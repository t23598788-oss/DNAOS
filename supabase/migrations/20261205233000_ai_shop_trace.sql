begin;
create or replace function public.ai_shop_history()
returns jsonb language sql stable security definer set search_path = pg_catalog, public, system
as $$
  with own_turns as (
    select id, client_name, question, action, result, quote_id, created_at
    from system.ai_shop_turns where buyer_id = auth.uid()
    order by created_at desc, id desc limit 60
  )
  select coalesce(jsonb_agg(
    to_jsonb(t) || jsonb_build_object('order_record', proof.record)
    order by t.created_at, t.id), '[]'::jsonb)
  from own_turns t
  left join lateral (
    select jsonb_build_object(
      'order_id', o.order_id, 'created_at', o.created_at, 'status', o.status,
      'items', coalesce((
        select jsonb_agg(jsonb_build_object(
          'order_item_id', oi.order_item_id, 'listing_id', oi.listing_id,
          'quantity', oi.quantity, 'unit', oi.unit, 'unit_price', oi.unit_price,
          'line_total', oi.line_total,
          'stock', case when available.listing_id is not null then jsonb_build_object(
            'on_hand', available.on_hand_quantity, 'reserved', available.reserved_quantity,
            'available', available.available_quantity) end,
          'reservation', (
            select jsonb_build_object('id', r.reservation_id, 'status', r.status, 'quantity', r.quantity)
            from public.stock_reservations r where r.order_item_id = oi.order_item_id
            order by r.reservation_id limit 1
          )
        ) order by oi.order_item_id)
        from public.order_items oi
        left join public.inventory_stocks available on available.listing_id = oi.listing_id
        where oi.order_id = o.order_id
      ), '[]'::jsonb)
    ) as record
    from public.orders o
    where t.action = 'order' and o.order_no = t.result->>'order_no' and o.created_by = auth.uid()
  ) proof on true;
$$;

revoke all on function public.ai_shop_history() from public, anon;
grant execute on function public.ai_shop_history() to authenticated;
notify pgrst, 'reload schema';
commit;

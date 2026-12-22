begin;
create schema if not exists system;

create table system.ai_shop_listings (
  listing_id uuid primary key references public.listings(listing_id) on delete cascade
);

create table system.ai_shop_turns (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id) on delete cascade,
  client_name text not null,
  question text not null,
  action text not null check (action in ('search', 'quote', 'order')),
  result jsonb not null,
  quote_id uuid unique references system.ai_shop_turns(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index ai_shop_turns_buyer_recent on system.ai_shop_turns (buyer_id, created_at desc, id);
alter table system.ai_shop_listings enable row level security;
alter table system.ai_shop_turns enable row level security;
revoke all on system.ai_shop_listings, system.ai_shop_turns from public, anon, authenticated;

create function public.ai_shop_history()
returns jsonb language sql stable security definer set search_path = pg_catalog, public, system
as $$
  select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at, t.id), '[]'::jsonb)
  from (
    select id, client_name, question, action, result, created_at
    from system.ai_shop_turns where buyer_id = auth.uid()
    order by created_at desc, id desc limit 60
  ) t;
$$;

create function public.ai_shop_turn(p_action text, p_client text, p_question text, p_input jsonb)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, system
as $$
declare
  buyer uuid := auth.uid();
  matches jsonb;
  item record;
  qty numeric;
  quote system.ai_shop_turns%rowtype;
  order_data jsonb;
  answer jsonb;
  buyer_org uuid;
  turn_id uuid := gen_random_uuid();
begin
  if buyer is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  if coalesce(length(btrim(p_client)),0) not between 1 and 60
     or coalesce(length(btrim(p_question)),0) not between 1 and 500
     or jsonb_typeof(p_input) is distinct from 'object' then
    raise exception 'INVALID_REQUEST' using errcode = '22023';
  end if;

  if p_action = 'search' then
    select coalesce(jsonb_agg(to_jsonb(s)), '[]'::jsonb) into matches
    from (
      select p.id as listing_id, p.name, p.price as unit_price, i.stock_unit as unit, i.available_quantity
      from system.ai_shop_listings offered
      join public.products p on p.id = offered.listing_id
      join public.inventory_stocks i on i.listing_id = p.id
      where p.status = 'AVAILABLE' and p.price >= 0 and i.available_quantity > 0
        and strpos(lower(p.name), lower(left(coalesce(p_input->>'query',''),120))) > 0
      order by p.name, p.id limit 12
    ) s;
    answer := jsonb_build_object('items', matches, 'currency', 'THB');

  elsif p_action in ('quote', 'order') then
    if p_action = 'order' then
      select * into quote from system.ai_shop_turns
        where id = (p_input->>'quote_id')::uuid and buyer_id = buyer and action = 'quote' for update;
      if not found then raise exception 'QUOTE_NOT_FOUND' using errcode = '42501'; end if;
      select result into answer from system.ai_shop_turns where quote_id = quote.id;
      if found then return answer; end if;
      if quote.created_at < now() - interval '10 minutes' then
        raise exception 'QUOTE_EXPIRED' using errcode = 'P0001';
      end if;
      qty := (quote.result->>'quantity')::numeric;
    else
      if coalesce(p_input->>'quantity','') !~ '^[0-9]{1,9}([.][0-9]{1,4})?$' then
        raise exception 'INVALID_QUANTITY' using errcode = '22023';
      end if;
      qty := (p_input->>'quantity')::numeric;
    end if;

    select p.id, p.name, p.price, i.available_quantity, i.stock_unit, l.organization_id
      into item
      from system.ai_shop_listings offered
      join public.listings l on l.listing_id = offered.listing_id
      join public.products p on p.id = offered.listing_id
      join public.inventory_stocks i on i.listing_id = p.id
      where p.id = coalesce(quote.result->>'listing_id', p_input->>'listing_id')::uuid
        and p.status = 'AVAILABLE' and p.price >= 0
      for update of p, i, offered;
    if not found then raise exception 'LISTING_NOT_ORDERABLE' using errcode = 'P0001'; end if;
    if qty <= 0 then raise exception 'INVALID_QUANTITY' using errcode = '22023'; end if;
    if item.available_quantity < qty then raise exception 'OUT_OF_STOCK' using errcode = 'P0001'; end if;

    if p_action = 'quote' then
      answer := jsonb_build_object('quote_id', turn_id, 'listing_id', item.id, 'name', item.name,
        'quantity', qty, 'unit', item.stock_unit, 'unit_price', item.price, 'total', qty*item.price,
        'currency', 'THB', 'expires_at', now() + interval '10 minutes');
    else
      if item.price is distinct from (quote.result->>'unit_price')::numeric
         or item.stock_unit is distinct from quote.result->>'unit' then
        raise exception 'QUOTE_CHANGED' using errcode = 'P0001';
      end if;
      -- Use the buyer's own shop association behind the existing order engine.
      -- The client cannot supply a buyer, seller or price.
      select o.id into buyer_org
        from public.organizations o join public.org_members m on m.organization_id = o.id
        where o.created_by = buyer and m.user_id = buyer and o.id <> item.organization_id
        order by o.created_at, o.id limit 1;
      if buyer_org is null then raise exception 'BUYER_SETUP_REQUIRED' using errcode = '42501'; end if;
      order_data := system.create_order(item.organization_id, buyer_org,
        jsonb_build_array(jsonb_build_object('listing_id', item.id, 'quantity', qty)));
      answer := jsonb_build_object('order_no', order_data->>'order_no', 'status', order_data->>'status',
        'name', item.name, 'quantity', qty, 'unit', item.stock_unit, 'total', qty*item.price,
        'currency','THB', 'payment', 'not_charged');
    end if;
  else
    raise exception 'INVALID_ACTION' using errcode = '22023';
  end if;

  insert into system.ai_shop_turns(id,buyer_id,client_name,question,action,result,quote_id)
    values(turn_id,buyer,btrim(p_client),btrim(p_question),p_action,answer,quote.id);
  return answer;
end;
$$;

revoke all on function public.ai_shop_history() from public, anon;
revoke all on function public.ai_shop_turn(text,text,text,jsonb) from public, anon;
grant execute on function public.ai_shop_history() to authenticated;
grant execute on function public.ai_shop_turn(text,text,text,jsonb) to authenticated;
notify pgrst, 'reload schema';
commit;

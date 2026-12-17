-- Link role_assignments.partner_id to partners(id) so a dangling partner
-- reference cannot be stored (silent fail prevention). Safe to re-run.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'role_assignments_partner_id_fkey'
      and conrelid = 'public.role_assignments'::regclass
  ) then
    alter table public.role_assignments
      add constraint role_assignments_partner_id_fkey
      foreign key (partner_id) references public.partners (id)
      on update cascade on delete set null;
  end if;
end
$$;

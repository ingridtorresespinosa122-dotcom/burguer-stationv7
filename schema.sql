-- Ejecutar una vez en SQL Editor. No borra datos existentes.
create table if not exists public.burger_state (
 id integer primary key check (id = 1),
 revision bigint not null default 0,
 payload jsonb
);
alter table public.burger_state enable row level security;
revoke all on public.burger_state from anon, authenticated;
grant select, insert, update on public.burger_state to service_role;
insert into public.burger_state(id) values (1) on conflict (id) do nothing;

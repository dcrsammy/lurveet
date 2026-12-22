-- Editable website content. Safe to run more than once.
create table if not exists site (id int primary key default 1 check (id = 1), data jsonb not null default '{}');
insert into site (id) values (1) on conflict do nothing;
alter table site enable row level security;
drop policy if exists "read site" on site;
create policy "read site" on site for select using (true);
drop policy if exists "admin edits site" on site;
create policy "admin edits site" on site for all using (is_admin()) with check (is_admin());
grant select on site to anon;
grant select, insert, update on site to authenticated;
grant all on site to service_role;

alter table products add column if not exists featured boolean not null default false;

drop policy if exists "admin uploads product images" on storage.objects;
create policy "admin uploads product images" on storage.objects for insert to authenticated with check (bucket_id = 'products' and public.is_admin());

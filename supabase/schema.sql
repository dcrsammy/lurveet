create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  category text not null default 'Dresses',
  description text not null default '',
  price_pence int not null check (price_pence >= 30),
  image_url text not null,
  sizes text[] not null default '{8,10,12,14,16,18,20}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  is_admin boolean not null default false
);
create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  email text,
  items jsonb not null,
  total_pence int not null,
  status text not null default 'pending' check (status in ('pending','paid','sent','cancelled')),
  shipping jsonb,
  stripe_session_id text unique,
  created_at timestamptz not null default now()
);

create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into profiles (id) values (new.id); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create function is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from profiles where id = auth.uid()), false) $$;

alter table products enable row level security;
alter table profiles enable row level security;
alter table orders enable row level security;

create policy "read active products" on products for select using (active or is_admin());
create policy "admin manages products" on products for all using (is_admin()) with check (is_admin());
create policy "read own profile" on profiles for select using (id = auth.uid());
create policy "read own orders" on orders for select using (user_id = auth.uid() or is_admin());
create policy "admin updates orders" on orders for update using (is_admin()) with check (is_admin());

insert into products (slug,name,category,price_pence,image_url) values
 ('spiral-dress','The spiral dress','Dresses',24500,'/img/spiral.jpg'),
 ('stripe-bodice','The stripe bodice','Sets',19500,'/img/stripe.jpg'),
 ('winter-layer','The winter layer','Layers',38000,'/img/layer.jpg');

-- Table permissions (newer Supabase projects don't grant these automatically). Row rules above still apply.
grant select on products to anon;
grant select, insert, update on products to authenticated;
grant select on profiles to authenticated;
grant select, update on orders to authenticated;
grant all on products, profiles, orders to service_role;

-- Order tracking. Safe to run more than once.
alter table orders add column if not exists token uuid not null default gen_random_uuid();
alter table orders add column if not exists tracking_number text;
alter table orders add column if not exists tracking_url text;
create unique index if not exists orders_token on orders (token);
alter table orders drop constraint if exists orders_status_check;
alter table orders add constraint orders_status_check check (status in ('pending','paid','packed','sent','delivered','cancelled'));

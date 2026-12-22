insert into storage.buckets (id,name,public) values ('products','products',true);
create policy "admin uploads product images" on storage.objects for insert to authenticated with check (bucket_id = 'products' and public.is_admin());

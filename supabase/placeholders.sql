-- Placeholder pieces with stock photos. Edit or hide them in the admin page. Safe to run more than once.
update products set category = 'Women' where slug in ('spiral-dress','stripe-bodice','winter-layer');
insert into products (slug, name, category, price_pence, image_url) values
  ('garden-wrap-dress','The garden wrap dress','Women',18500,'/img/stock/w1.jpg'),
  ('ember-midi','The ember midi','Women',21000,'/img/stock/w2.jpg'),
  ('gallery-gown','The gallery gown','Women',32000,'/img/stock/w3.jpg'),
  ('sunbird-jacket','The sunbird jacket','Women',16500,'/img/stock/w4.jpg'),
  ('forest-two-piece','The forest two-piece','Women',23000,'/img/stock/w5.jpg'),
  ('carnival-mini','The carnival mini','Women',14000,'/img/stock/w6.jpg'),
  ('mosaic-shirt','The mosaic shirt','Men',9500,'/img/stock/m1.jpg'),
  ('savannah-shirt','The savannah shirt','Men',8500,'/img/stock/m2.jpg'),
  ('panel-tunic','The panel tunic','Men',12000,'/img/stock/m3.jpg'),
  ('fern-shirt','The fern shirt','Men',8000,'/img/stock/m4.jpg'),
  ('kente-camp-shirt','The kente camp shirt','Men',9000,'/img/stock/m5.jpg')
on conflict (slug) do nothing;

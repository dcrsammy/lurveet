// Lurveet tables in Cloudflare D1 (SQLite), made automatically on first use.
// Same shape as the old Supabase schema in supabase/ (kept for reference).
export const schema = `
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE CHECK (slug NOT GLOB '*[^a-z0-9-]*' AND length(slug) > 0),
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Dresses',
  description TEXT NOT NULL DEFAULT '',
  price_pence INTEGER NOT NULL CHECK (price_pence >= 30),
  image_url TEXT NOT NULL,
  sizes TEXT NOT NULL DEFAULT '["8","10","12","14","16","18","20"]',
  active INTEGER NOT NULL DEFAULT 1,
  featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  is_admin INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  email TEXT,
  items TEXT NOT NULL,
  total_pence INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','packed','sent','delivered','cancelled')),
  shipping TEXT,
  stripe_session_id TEXT UNIQUE,
  token TEXT NOT NULL UNIQUE DEFAULT (lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) || '-' || substr('89ab', 1 + (abs(random()) % 4), 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))),
  tracking_number TEXT,
  tracking_url TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS site (id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1), data TEXT NOT NULL DEFAULT '{}');
INSERT OR IGNORE INTO site (id) VALUES (1);
INSERT OR IGNORE INTO products (id, slug, name, category, price_pence, image_url) VALUES
 ('p-spiral', 'spiral-dress', 'The spiral dress', 'Women', 24500, '/img/spiral.jpg'),
 ('p-stripe', 'stripe-bodice', 'The stripe bodice', 'Women', 19500, '/img/stripe.jpg'),
 ('p-layer', 'winter-layer', 'The winter layer', 'Women', 38000, '/img/layer.jpg');
`;

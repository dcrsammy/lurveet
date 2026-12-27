# Lurveet store

Next.js, Stripe Checkout, Cloudflare Workers, with a Cloudflare D1 database for accounts, orders, site content and product photos. All on Cloudflare's free plan.

## Setup (test mode first)
1. Copy `.env.example` to `.env.local` and fill it in (Stripe key: `sk_test_...`).
2. `npm install`, then `npm run dev`. It uses a local copy of the database; the tables and the first three products are made on the first visit.
3. Webhook locally: `stripe listen --forward-to localhost:3000/api/webhook`, then put the `whsec_...` value in STRIPE_WEBHOOK_SECRET.
4. The admin: set `ADMIN_EMAIL` to your sister's email, then she creates her account on /account. Another admin later:
   `npx wrangler d1 execute lurveet --remote --command "UPDATE profiles SET is_admin = 1 WHERE id = (SELECT id FROM auth_users WHERE email = 'HER_EMAIL')"`

## Deploy to Cloudflare
- Add the secrets with `npx wrangler secret put NAME` (see `.env.example`), and `ADMIN_EMAIL`.
- `npm run deploy`. The D1 database `lurveet` is created and linked on the first deploy.
- With `RESEND_API_KEY` set, new accounts confirm their email and "Forgot password" sends a reset link (from EMAIL_FROM). Without it, accounts work without email confirmation, so guest orders can be claimed by anyone who signs up with that email: set Resend up before launch.
- In Stripe, add a webhook to `https://lurveet.com/api/webhook` for `checkout.session.completed`
  and `checkout.session.async_payment_succeeded`.

## Moving the old data from Supabase
With the Supabase project restored, and after opening the new site once:
```
SUPABASE_URL=https://<project>.supabase.co SUPABASE_SERVICE_KEY=<service role key> \
  node scripts/import-to-d1.mjs > import.sql
npx wrangler d1 execute lurveet --remote --file import.sql
```
It copies products, orders, site content, accounts and product photos. Passwords can't be copied, so existing customers sign up again with the same email and confirm it to keep their account.

## Before taking real money
- Place a test order with card 4242 4242 4242 4242 and check it shows as paid in /admin.
- Set DELIVERY_PENCE, real products and sizes, returns, privacy and terms pages.
- Stock levels are not tracked: hide a product in /admin when it sells out.

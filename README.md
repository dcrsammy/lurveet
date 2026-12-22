# Lurveet store

Next.js, Supabase (accounts, orders, product photos), Stripe Checkout, Cloudflare Workers.

## Setup (test mode first)
1. Create a Supabase project. In its SQL editor run `supabase/schema.sql`, then `supabase/storage.sql`.
2. Supabase > Authentication > URL configuration: set the Site URL, and add `<site>/account` to redirect URLs.
   Supabase's built-in email sender is heavily limited, so set up custom SMTP (Resend works) before launch.
3. Copy `.env.example` to `.env.local` and fill it in (Stripe key: `sk_test_...`).
4. `npm install`, then `npm run dev`.
5. Webhook locally: `stripe listen --forward-to localhost:3000/api/webhook`, then put the `whsec_...` value in STRIPE_WEBHOOK_SECRET.
6. Create your sister's account on /account, then in the SQL editor:
   `update profiles set is_admin = true where id = (select id from auth.users where email = 'HER_EMAIL');`

## Deploy to Cloudflare
- The two NEXT_PUBLIC values must be in `.env.local` (or CI build variables) when you build.
- Add the others with `npx wrangler secret put NAME`.
- `npm run deploy`
- In Stripe, add a webhook to `https://lurveet.com/api/webhook` for `checkout.session.completed`
  and `checkout.session.async_payment_succeeded`.

## Before taking real money
- Place a test order with card 4242 4242 4242 4242 and check it shows as paid in /admin.
- Set DELIVERY_PENCE, real products and sizes, returns, privacy and terms pages.
- Stock levels are not tracked: hide a product in /admin when it sells out.

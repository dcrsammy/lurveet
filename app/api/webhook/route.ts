import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import { SUPABASE_URL as url } from '../../../lib/config'

export async function POST(req: Request) {
  const { SUPABASE_SERVICE_ROLE_KEY: service, STRIPE_SECRET_KEY: sk, STRIPE_WEBHOOK_SECRET: wh, RESEND_API_KEY, EMAIL_FROM, SHOP_EMAIL } = process.env
  if (!service || !sk || !wh) return new Response('Not configured', { status: 503 })
  const stripe = new Stripe(sk, { httpClient: Stripe.createFetchHttpClient() })
  let event: Stripe.Event
  try {
    event = await stripe.webhooks.constructEventAsync(await req.text(), req.headers.get('stripe-signature') || '', wh, undefined, Stripe.createSubtleCryptoProvider())
  } catch { return new Response('Bad signature', { status: 400 }) }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const s = event.data.object as Stripe.Checkout.Session
    if (s.payment_status === 'paid') {
      const db = createClient(url, service, { auth: { persistSession: false } })
      // Only a pending order can become paid, so repeat deliveries do nothing
      const { data, error } = await db.from('orders').update({ status: 'paid', email: s.customer_details?.email, shipping: s.collected_information?.shipping_details ?? null })
        .eq('id', s.metadata?.order_id ?? '').eq('status', 'pending').select('id,email,total_pence')
      if (error) return new Response('Database error', { status: 500 })
      const o = data?.[0]
      if (o && RESEND_API_KEY && EMAIL_FROM) {
        const send = (to: string, subject: string) => fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: EMAIL_FROM, to, subject, text: `Order ${o.id}\nTotal: £${(o.total_pence / 100).toFixed(2)}` }) }).catch(console.error)
        if (o.email) await send(o.email, 'Your Lurveet order is confirmed')
        if (SHOP_EMAIL) await send(SHOP_EMAIL, 'New Lurveet order')
      }
    }
  }
  return new Response('ok')
}

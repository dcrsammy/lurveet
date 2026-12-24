import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import { allowed } from '@/lib/limit'
import { merge, deliveryPence } from '../../../lib/content'
import { SUPABASE_URL as url, SITE_URL as site } from '../../../lib/config'

export async function POST(req: Request) {
  const { SUPABASE_SERVICE_ROLE_KEY: service, STRIPE_SECRET_KEY: sk } = process.env
  if (!service || !sk) return Response.json({ error: 'Checkout is not connected yet.' }, { status: 503 })
  if (!(await allowed(req))) return Response.json({ error: 'Too many attempts. Wait a minute and try again.' }, { status: 429 })
  const body = await req.json().catch(() => null) as { lines?: { slug: string; size: string; q: number }[] } | null
  const lines = body?.lines
  if (!Array.isArray(lines) || !lines.length || lines.length > 30) return Response.json({ error: 'Your bag is empty.' }, { status: 400 })
  const db = createClient(url, service, { auth: { persistSession: false } })

  // Prices always come from the database, never from the browser
  const { data: products, error } = await db.from('products').select('slug,name,price_pence,sizes').eq('active', true).in('slug', lines.map(l => String(l?.slug)))
  if (error) return Response.json({ error: 'Checkout is unavailable. Please try again.' }, { status: 500 })
  const items = []
  for (const l of lines) {
    const p = products.find(x => x.slug === l?.slug)
    if (!p || !p.sizes.includes(l.size) || !Number.isInteger(l.q) || l.q < 1 || l.q > 10)
      return Response.json({ error: 'Something in your bag is no longer available. Remove it and try again.' }, { status: 400 })
    items.push({ slug: p.slug, name: p.name, size: l.size, q: l.q, price_pence: p.price_pence })
  }
  const token = req.headers.get('authorization')?.replace('Bearer ', '')
  const user = token ? (await db.auth.getUser(token)).data.user : null
  const saved = await db.from('site').select('data').eq('id', 1).maybeSingle()
  const delivery = deliveryPence(merge(saved.data?.data))
  const total = items.reduce((s, i) => s + i.q * i.price_pence, delivery)

  const { data: order, error: oe } = await db.from('orders').insert({ user_id: user?.id ?? null, email: user?.email ?? null, items, total_pence: total }).select('id').single()
  if (oe) return Response.json({ error: 'Could not start your order. Please try again.' }, { status: 500 })

  const stripe = new Stripe(sk, { httpClient: Stripe.createFetchHttpClient() })
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      // Carry the Lurveet look onto Stripe's payment page: ivory, square edges, deep brown
      branding_settings: { display_name: 'Lurveet', background_color: '#f7f2ec', button_color: '#452a14', border_style: 'rectangular', font_family: 'lora' },
      customer_email: user?.email,
      line_items: items.map(i => ({ quantity: i.q, price_data: { currency: 'gbp', unit_amount: i.price_pence, product_data: { name: `${i.name}, size ${i.size}` } } })),
      shipping_address_collection: { allowed_countries: ['GB'] },
      shipping_options: [{ shipping_rate_data: { type: 'fixed_amount', display_name: 'UK delivery', fixed_amount: { amount: delivery, currency: 'gbp' } } }],
      metadata: { order_id: order.id },
      success_url: `${site}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/bag`,
    })
    await db.from('orders').update({ stripe_session_id: session.id }).eq('id', order.id)
    return Response.json({ url: session.url })
  } catch (e) {
    console.error(e)
    return Response.json({ error: 'Payment could not be opened. Please try again.' }, { status: 502 })
  }
}

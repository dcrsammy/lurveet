import Stripe from 'stripe'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL } from '@/lib/config'
import Clear from './Clear'
export const dynamic = 'force-dynamic'
export default async function Page({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams; const sk = process.env.STRIPE_SECRET_KEY
  let paid = false, token = ''
  if (session_id && sk) try { paid = (await new Stripe(sk, { httpClient: Stripe.createFetchHttpClient() }).checkout.sessions.retrieve(session_id)).payment_status === 'paid' } catch {}
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (paid && service) token = (await createClient(SUPABASE_URL, service, { auth: { persistSession: false } }).from('orders').select('*').eq('stripe_session_id', session_id!).maybeSingle()).data?.token ?? ''
  return <main className="pad">{paid ? <><Clear /><h1>Thank you, your order is confirmed</h1></> : <><h1>We couldn’t confirm a payment</h1><p>If money left your account, contact us before ordering again.</p></>}<p>{token && <Link className="btn fill" href={`/order/${token}`}>Track your order</Link>}<Link className="btn" href="/shop">Back to the shop</Link></p></main>
}

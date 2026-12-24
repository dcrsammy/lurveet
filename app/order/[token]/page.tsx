import { notFound } from 'next/navigation'
import { serviceDb } from '@/lib/server'
import { gbp } from '@/lib/db'
import { steps, label } from '@/lib/status'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Your order', robots: { index: false }, referrer: 'no-referrer' as const }

// The long random token in the address is the key, so no sign in is needed. No address or email is shown.
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params; const db = serviceDb()
  if (!db || !/^[0-9a-f-]{36}$/i.test(token)) notFound()
  const { data: o } = await db.from('orders').select('*').eq('token', token).neq('status', 'pending').maybeSingle()
  if (!o) notFound()
  const at = steps.indexOf(o.status)
  return <main className="pad"><h1>Your order</h1><p>Placed {new Date(o.created_at).toLocaleDateString('en-GB')}</p>
    {o.status === 'cancelled' ? <h2>Cancelled</h2> : <ol style={{ listStyle: 'none', padding: 0, margin: '24px 0' }}>{steps.map((s, i) => <li key={s} style={{ padding: '6px 0', opacity: i <= at ? 1 : .35 }}>{i <= at ? '●' : '○'} {label(s)}</li>)}</ol>}
    {o.tracking_number && <p>Tracking number: {o.tracking_number}</p>}
    {o.tracking_url && /^https?:\/\//i.test(o.tracking_url) && <p><a href={o.tracking_url} target="_blank" rel="noreferrer"><u>Track the parcel</u></a></p>}
    <h2>Items</h2>{(o.items as { name: string; size: string; q: number }[]).map((i, k) => <p key={k}>{i.q} × {i.name}, size {i.size}</p>)}<p>Total {gbp(o.total_pence)}</p></main>
}

'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useBag, writeBag } from '@/lib/bag'
import { gbp, supabase, type Product } from '@/lib/db'
export default function BagView({ products }: { products: Product[] }) {
  const bag = useBag(); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  const lines = bag.flatMap((l, i) => { const p = products.find(x => x.slug === l.slug); return p ? [{ ...l, p, i }] : [] })
  if (!lines.length) return <p>Your bag is empty. <Link href="/shop"><u>Browse the shop</u></Link></p>
  async function pay() {
    setBusy(true); setMsg('')
    try {
      const token = supabase ? (await supabase.auth.getSession()).data.session?.access_token : undefined
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ lines: lines.map(({ slug, size, q }) => ({ slug, size, q })) }) })
      const j = await r.json()
      if (j.url) { location.href = j.url; return }
      setMsg(j.error || 'Checkout failed. Please try again.')
    } catch { setMsg('Checkout failed. Check your connection and try again.') }
    setBusy(false)
  }
  return <div>{lines.map(l => <div className="line" key={l.slug + l.size}><img src={l.p.image_url} alt="" /><div>{l.p.name}<br />Size {l.size}, quantity {l.q}</div><span>{gbp(l.q * l.p.price_pence)}</span><button className="link" onClick={() => writeBag(bag.filter((_, k) => k !== l.i))}>Remove</button></div>)}
    <h2>Subtotal {gbp(lines.reduce((s, l) => s + l.q * l.p.price_pence, 0))}</h2>
    <button className="plain" onClick={pay} disabled={busy}>{busy ? 'Opening payment' : 'Checkout'}</button><p role="status">{msg}</p></div>
}

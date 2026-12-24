'use client'
import { useState } from 'react'
import { supabase, gbp } from '@/lib/db'
import { label } from '@/lib/status'
export type Order = { id: string; email: string; total_pence: number; status: string; created_at: string; items: { name: string; size: string; q: number }[]; shipping: { name?: string; address?: Record<string, string | null> } | null; token?: string; tracking_number?: string | null; tracking_url?: string | null }

export default function Orders({ orders, setMsg, load }: { orders: Order[]; setMsg: (m: string) => void; load: () => void }) {
  const [busy, setBusy] = useState(false)
  async function act(id: string, action: string, form: HTMLFormElement) {
    const f = new FormData(form); setBusy(true); setMsg('Saving')
    try {
      const token = (await supabase!.auth.getSession()).data.session?.access_token
      const r = await fetch('/api/admin/order', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ id, action, tracking_number: f.get('tracking_number'), tracking_url: f.get('tracking_url') }) })
      const j = await r.json(); setMsg(j.error || j.message); load()
    } catch { setMsg('Could not save. Check your connection and try again.') }
    setBusy(false)
  }
  if (!orders.length) return <p>No paid orders yet.</p>
  return <div style={{ maxWidth: 640 }}>{orders.map(o => <details key={o.id}>
    <summary>{new Date(o.created_at).toLocaleDateString('en-GB')}, {gbp(o.total_pence)}, {label(o.status)}</summary>
    <p>{o.email}<br />{o.items.map(i => `${i.q} × ${i.name} (${i.size})`).join(', ')}<br />{[o.shipping?.name, ...Object.values(o.shipping?.address ?? {})].filter(Boolean).join(', ')}</p>
    <form onSubmit={e => { e.preventDefault(); act(o.id, 'save', e.currentTarget) }}>
      <label>Tracking number<input name="tracking_number" defaultValue={o.tracking_number ?? ''} /></label>
      <label>Courier tracking link (optional)<input name="tracking_url" type="url" placeholder="https://" defaultValue={o.tracking_url ?? ''} /></label>
      {o.status === 'paid' && <button type="button" className="link" style={{ marginRight: 18 }} disabled={busy} onClick={e => act(o.id, 'packed', e.currentTarget.form!)}>Mark as packed</button>}
      {(o.status === 'paid' || o.status === 'packed') && <button type="button" className="plain" style={{ marginRight: 18 }} disabled={busy} onClick={e => act(o.id, 'sent', e.currentTarget.form!)}>Mark as sent and email customer</button>}
      {o.status === 'sent' && <button type="button" className="plain" style={{ marginRight: 18 }} disabled={busy} onClick={e => act(o.id, 'delivered', e.currentTarget.form!)}>Mark as delivered</button>}
      <button className="link" style={{ marginRight: 18 }} disabled={busy}>Save tracking only</button>
      {(o.status === 'sent' || o.status === 'delivered') && <button type="button" className="link" disabled={busy} onClick={e => act(o.id, 'resend', e.currentTarget.form!)}>Email tracking again</button>}
    </form>
    {o.token && <p><a href={`/order/${o.token}`} target="_blank"><u>View the customer’s status page</u></a></p>}
  </details>)}</div>
}

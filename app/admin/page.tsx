'use client'
import { useCallback, useEffect, useState } from 'react'
import { supabase, gbp } from '@/lib/db'
import SiteEditor from './SiteEditor'
import Products, { type P } from './Products'
type Order = { id: string; email: string; total_pence: number; status: string; created_at: string; items: { name: string; size: string; q: number }[]; shipping: { name?: string; address?: Record<string, string | null> } | null }
export default function Admin() {
  const [ok, setOk] = useState<boolean | null>(null); const [products, setP] = useState<P[]>([]); const [orders, setO] = useState<Order[]>([]); const [msg, setMsg] = useState(''); const [tab, setTab] = useState('Website')
  const load = useCallback(async () => {
    if (!supabase) return setOk(false)
    const u = (await supabase.auth.getUser()).data.user
    const a = u && (await supabase.from('profiles').select('is_admin').eq('id', u.id).single()).data?.is_admin
    setOk(!!a); if (!a) return
    setP((await supabase.from('products').select('*').order('created_at', { ascending: false })).data ?? [])
    setO((await supabase.from('orders').select('*').neq('status', 'pending').order('created_at', { ascending: false })).data ?? [])
  }, [])
  useEffect(() => { load() }, [load])
  if (ok === null) return <main className="pad"><p>Loading</p></main>
  if (!ok || !supabase) return <main className="pad"><h1>Shop manager</h1><p>Sign in with an admin account to see this page.</p></main>
  const db = supabase
  const change = async (table: string, id: string, v: object) => { const r = await db.from(table).update(v).eq('id', id); setMsg(r.error?.message ?? 'Saved.'); load() }
  return <main className="pad"><h1>Shop manager</h1>
    <p>{['Website', 'Products', 'Orders'].map(t => <button key={t} type="button" className={tab === t ? 'plain' : 'link'} style={{ marginRight: 18 }} onClick={() => { setTab(t); setMsg('') }}>{t}</button>)}</p>
    <p role="status">{msg}</p>
    {/* Kept mounted so unsaved edits survive switching tabs */}
    <div hidden={tab !== 'Website'}><SiteEditor /></div>
    {tab === 'Products' && <Products products={products} setMsg={setMsg} load={load} />}
    {tab === 'Orders' && <div>{orders.length ? orders.map(o => <div className="line" key={o.id}><div>{new Date(o.created_at).toLocaleDateString('en-GB')}, {o.email}, {o.status}<br />{o.items.map(i => `${i.q} × ${i.name} (${i.size})`).join(', ')}<br />{[o.shipping?.name, ...Object.values(o.shipping?.address ?? {})].filter(Boolean).join(', ')}</div><span>{gbp(o.total_pence)}</span>{o.status === 'paid' && <button className="link" onClick={() => change('orders', o.id, { status: 'sent' })}>Mark as sent</button>}</div>) : <p>No paid orders yet.</p>}</div>}
  </main>
}

'use client'
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/db'
import SiteEditor from './SiteEditor'
import Products, { type P } from './Products'
import Orders, { type Order } from './Orders'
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
  return <main className="pad"><h1>Shop manager</h1>
    <p>{['Website', 'Products', 'Orders'].map(t => <button key={t} type="button" className={tab === t ? 'plain' : 'link'} style={{ marginRight: 18 }} onClick={() => { setTab(t); setMsg('') }}>{t}</button>)}</p>
    <p role="status">{msg}</p>
    {/* Kept mounted so unsaved edits survive switching tabs */}
    <div hidden={tab !== 'Website'}><SiteEditor /></div>
    {tab === 'Products' && <Products products={products} setMsg={setMsg} load={load} />}
    {tab === 'Orders' && <Orders orders={orders} setMsg={setMsg} load={load} />}
  </main>
}

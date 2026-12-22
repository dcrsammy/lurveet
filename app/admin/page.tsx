'use client'
import { useCallback, useEffect, useState } from 'react'
import { supabase, gbp, type Product } from '@/lib/db'
type P = Product & { active: boolean }
type Order = { id: string; email: string; total_pence: number; status: string; created_at: string; items: { name: string; size: string; q: number }[]; shipping: { name?: string; address?: Record<string, string | null> } | null }
export default function Admin() {
  const [ok, setOk] = useState<boolean | null>(null); const [products, setP] = useState<P[]>([]); const [orders, setO] = useState<Order[]>([]); const [msg, setMsg] = useState('')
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
  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form); setMsg('Saving')
    const file = f.get('image') as File; const name = String(f.get('name')).trim()
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const path = `${slug}-${Date.now()}.${file.name.split('.').pop()}`
    const up = await db.storage.from('products').upload(path, file)
    if (up.error) return setMsg(up.error.message)
    const r = await db.from('products').insert({ name, slug, category: String(f.get('category')), description: String(f.get('description')), price_pence: Math.round(Number(f.get('price')) * 100),
      sizes: String(f.get('sizes')).split(',').map(s => s.trim()).filter(Boolean), image_url: db.storage.from('products').getPublicUrl(path).data.publicUrl })
    if (r.error) return setMsg(r.error.message)
    form.reset(); setMsg('Product added.'); load()
  }
  const change = async (table: string, id: string, v: object) => { const r = await db.from(table).update(v).eq('id', id); setMsg(r.error?.message ?? 'Saved.'); load() }
  return <main className="pad"><h1>Shop manager</h1><p role="status">{msg}</p>
    <h2>Add a product</h2><form onSubmit={add} style={{ maxWidth: 520 }}><label>Name<input name="name" required /></label><label>Category<input name="category" defaultValue="Dresses" required /></label>
      <label>Price in pounds<input name="price" type="number" step="0.01" min="0.30" required /></label><label>Sizes, separated by commas<input name="sizes" defaultValue="8,10,12,14,16,18,20" required /></label>
      <label>Description<textarea name="description" rows={4} /></label><label>Photo<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required /></label><button className="plain">Add product</button></form>
    <h2>Products</h2>{products.map(p => <div className="line" key={p.id}><img src={p.image_url} alt="" /><div>{p.name}<br />{gbp(p.price_pence)}</div><button className="link" onClick={() => change('products', p.id, { active: !p.active })}>{p.active ? 'Hide' : 'Show'}</button></div>)}
    <h2>Orders</h2>{orders.length ? orders.map(o => <div className="line" key={o.id}><div>{new Date(o.created_at).toLocaleDateString('en-GB')}, {o.email}, {o.status}<br />{o.items.map(i => `${i.q} × ${i.name} (${i.size})`).join(', ')}<br />{[o.shipping?.name, ...Object.values(o.shipping?.address ?? {})].filter(Boolean).join(', ')}</div><span>{gbp(o.total_pence)}</span>{o.status === 'paid' && <button className="link" onClick={() => change('orders', o.id, { status: 'sent' })}>Mark as sent</button>}</div>) : <p>No paid orders yet.</p>}
  </main>
}

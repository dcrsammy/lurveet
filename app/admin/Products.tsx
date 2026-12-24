'use client'
import { supabase, gbp, type Product } from '@/lib/db'
export type P = Product & { active: boolean }

export default function Products({ products, setMsg, load }: { products: P[]; setMsg: (m: string) => void; load: () => void }) {
  const db = supabase!
  async function save(e: React.FormEvent<HTMLFormElement>, p?: P) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form); setMsg('Saving')
    const name = String(f.get('name')).trim()
    const slug = p?.slug ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const file = f.get('image') as File
    let image_url = p?.image_url
    if (file?.size) {
      const path = `${slug}-${Date.now()}.${file.name.split('.').pop()}`
      const up = await db.storage.from('products').upload(path, file)
      if (up.error) return setMsg(up.error.message)
      image_url = db.storage.from('products').getPublicUrl(path).data.publicUrl
    }
    const row = { name, category: String(f.get('category')), description: String(f.get('description')), price_pence: Math.round(Number(f.get('price')) * 100),
      sizes: String(f.get('sizes')).split(',').map(s => s.trim()).filter(Boolean), featured: f.get('featured') === 'on', image_url }
    const r = p ? await db.from('products').update(row).eq('id', p.id) : await db.from('products').insert({ ...row, slug })
    if (r.error) return setMsg(r.error.message)
    if (!p) form.reset()
    setMsg(p ? 'Saved.' : 'Product added.'); load()
  }
  const toggle = async (p: P) => { const r = await db.from('products').update({ active: !p.active }).eq('id', p.id); setMsg(r.error?.message ?? 'Saved.'); load() }
  const fields = (p?: P) => <>
    <label>Name<input name="name" defaultValue={p?.name} required /></label><label>Category (Women or Men)<input name="category" defaultValue={p?.category ?? 'Women'} required /></label>
    <label>Price in pounds<input name="price" type="number" step="0.01" min="0.30" defaultValue={p ? p.price_pence / 100 : ''} required /></label>
    <label>Sizes, separated by commas<input name="sizes" defaultValue={p?.sizes.join(',') ?? '8,10,12,14,16,18,20'} required /></label>
    <label>Description<textarea name="description" rows={4} defaultValue={p?.description} /></label>
    <label style={{ display: 'block' }}><input name="featured" type="checkbox" defaultChecked={p?.featured} style={{ width: 'auto', marginRight: 8 }} />Show on the home page</label>
    <label>{p ? 'New photo (optional)' : 'Photo'}<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!p} /></label></>
  return <div style={{ maxWidth: 640 }}>
    <details><summary>Add a product</summary><form onSubmit={e => save(e)}>{fields()}<button className="plain">Add product</button></form></details>
    {products.map(p => <details key={p.id}><summary>{p.name}, {gbp(p.price_pence)}{p.active ? '' : ' (hidden)'}</summary>
      <img src={p.image_url} alt="" style={{ width: 140, height: 186, borderRadius: 12 }} />
      <form onSubmit={e => save(e, p)}>{fields(p)}<button className="plain">Save product</button>{' '}<button type="button" className="link" onClick={() => toggle(p)}>{p.active ? 'Hide from shop' : 'Show in shop'}</button></form></details>)}
  </div>
}

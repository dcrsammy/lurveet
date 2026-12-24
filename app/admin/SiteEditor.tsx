'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/db'
import { merge, type Content } from '@/lib/content'

type Key = Exclude<keyof Content, 'faq'>
type Field = [Key, string, ('area' | 'image')?]
const groups: [string, Field[]][] = [
  ['Home page', [['announcement', 'Announcement bar (leave empty to hide)'], ['hero_title', 'Headline'], ['hero_text', 'Text under the headline', 'area'], ['hero_button', 'Main button'], ['hero_button_2', 'Second button'], ['hero_image', 'Main photo', 'image'], ['marquee', 'Moving line'], ['products_heading', 'Products heading'], ['quote', 'Quote (leave empty to hide)', 'area'], ['footer_line', 'Line in the footer']]],
  ['New home page (preview)', [['film_her', 'Opening photo: her', 'image'], ['film_him', 'Opening photo: him', 'image'], ['moment1_name', 'First choice'], ['moment1_line', 'Its line'], ['moment1_pieces', 'Its pieces: product names separated by commas'], ['moment2_name', 'Second choice'], ['moment2_line', 'Its line'], ['moment2_pieces', 'Its pieces'], ['cloth_title', 'Fabric heading'], ['cloth_line', 'Fabric line'], ['cloth_image_1', 'Fabric photo 1', 'image'], ['cloth_image_2', 'Fabric photo 2', 'image']]],
  ['About page', [['about_title', 'Title'], ['about_body', 'Story', 'area'], ['about_image', 'Photo', 'image']]],
  ['Contact and social', [['contact_body', 'Introduction', 'area'], ['email', 'Email'], ['phone', 'Phone'], ['whatsapp', 'WhatsApp number with country code'], ['instagram', 'Instagram link (https://...)'], ['tiktok', 'TikTok link (https://...)']]],
  ['Delivery and returns', [['delivery_pounds', 'UK delivery fee in pounds (0 for free)'], ['delivery_body', 'Page text', 'area']]],
  ['Size guide', [['sizes_note', 'Note above the table'], ['sizes_table', 'One row per size: size, bust, waist, hips', 'area']]],
  ['Privacy and terms', [['privacy_body', 'Privacy policy', 'area'], ['terms_body', 'Terms and conditions', 'area']]],
]

export default function SiteEditor() {
  const [c, setC] = useState<Content | null>(null); const [msg, setMsg] = useState(''); const [dirty, setDirty] = useState(false)
  useEffect(() => {
    supabase!.from('site').select('data').eq('id', 1).maybeSingle().then(r => r.error ? setMsg(`Editing is not set up yet: ${r.error.message}`) : setC(merge(r.data?.data)))
  }, [])
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    addEventListener('beforeunload', warn); return () => removeEventListener('beforeunload', warn)
  }, [dirty])
  if (!c) return <p role="status">{msg || 'Loading'}</p>
  const set = (v: Partial<Content>) => { setC(x => ({ ...x!, ...v })); setDirty(true); setMsg('') }
  async function upload(key: Key, file?: File) {
    if (!file) return
    setMsg('Uploading photo')
    const path = `site/${key}-${Date.now()}.${file.name.split('.').pop()}`
    const up = await supabase!.storage.from('products').upload(path, file)
    if (up.error) return setMsg(up.error.message)
    set({ [key]: supabase!.storage.from('products').getPublicUrl(path).data.publicUrl })
    setMsg('Photo ready. Press Save to publish it.')
  }
  async function save() {
    if (!(Number(c!.delivery_pounds) >= 0) || !c!.delivery_pounds.trim()) return setMsg('The delivery fee must be a number.')
    setMsg('Saving')
    const r = await supabase!.from('site').upsert({ id: 1, data: c })
    if (r.error) return setMsg(r.error.message)
    setDirty(false); setMsg('Saved. The website is updated.')
  }
  const faq = (i: number, v: Partial<Content['faq'][number]>) => set({ faq: c.faq.map((f, k) => k === i ? { ...f, ...v } : f) })
  return <div style={{ maxWidth: 640 }}>
    <p className="note">For long text, leave a blank line between paragraphs. Start a line with ## to make a heading.</p>
    {groups.map(([title, fields]) => <details key={title}><summary>{title}</summary>{fields.map(([key, label, type]) => type === 'image'
      ? <label key={key}>{label}<img src={c[key]} alt="" style={{ width: 140, height: 186, borderRadius: 12 }} /><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => upload(key, e.target.files?.[0])} /></label>
      : <label key={key} style={{ display: 'block' }}>{label}{type === 'area' ? <textarea rows={key.endsWith('body') ? 12 : 4} value={c[key]} onChange={e => set({ [key]: e.target.value })} /> : <input value={c[key]} onChange={e => set({ [key]: e.target.value })} />}</label>)}</details>)}
    <details><summary>Questions page</summary>{c.faq.map((f, i) => <div key={i} style={{ marginBottom: 20 }}><label>Question<input value={f.q} onChange={e => faq(i, { q: e.target.value })} /></label><label>Answer<textarea rows={3} value={f.a} onChange={e => faq(i, { a: e.target.value })} /></label>
      <button type="button" className="link" onClick={() => set({ faq: c.faq.filter((_, k) => k !== i) })}>Remove question</button></div>)}
      <button type="button" className="link" onClick={() => set({ faq: [...c.faq, { q: '', a: '' }] })}>Add a question</button></details>
    <p style={{ marginTop: 20 }}><button type="button" className="plain" onClick={save}>Save website</button></p><p role="status">{msg || (dirty ? 'You have unsaved changes.' : '')}</p></div>
}

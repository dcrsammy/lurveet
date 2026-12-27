import { notFound } from 'next/navigation'
import Cards from '../../Cards'
import { getProducts } from '@/lib/products'
import { gbp } from '@/lib/db'
import Buy from './Buy'
export const dynamic = 'force-dynamic'
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const all = await getProducts()
  const p = all.find(x => x.slug === slug)
  if (!p) notFound()
  const more = all.filter(x => x.id !== p.id && x.category === p.category).slice(0, 3)
  return <main>
    <div className="piece"><div className="shot"><img src={p.image_url} alt={p.name} /></div>
      <div className="info"><h1>{p.name}</h1><p className="price">{gbp(p.price_pence)}</p><p>{p.description}</p><Buy key={p.slug} slug={p.slug} sizes={p.sizes} /></div></div>
    {more.length > 0 && <><h2 className="title">You may also like</h2><Cards items={more} /></>}
  </main>
}

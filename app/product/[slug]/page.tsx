import { notFound } from 'next/navigation'
import { getProducts, gbp } from '@/lib/db'
import Buy from './Buy'
export const dynamic = 'force-dynamic'
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = (await getProducts()).find(x => x.slug === slug)
  if (!p) notFound()
  return <main className="pad two"><div className="frame"><img src={p.image_url} alt={p.name} /></div>
    <div className="glass panel"><h1>{p.name}</h1><h2>{gbp(p.price_pence)}</h2><p>{p.description}</p><Buy slug={p.slug} sizes={p.sizes} /></div></main>
}

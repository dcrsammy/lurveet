import Link from 'next/link'
import { gbp, type Product } from '@/lib/db'
export default function Cards({ items }: { items: Product[] }) {
  if (!items.length) return <p className="empty">New pieces are on the way.</p>
  return <div className="grid">{items.map(p => <article key={p.id}><Link href={`/product/${p.slug}`}><div className="ph"><img src={p.image_url} alt={p.name} /></div><h3>{p.name}</h3><p>{gbp(p.price_pence)}</p></Link></article>)}</div>
}

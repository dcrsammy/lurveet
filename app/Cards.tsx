import Link from 'next/link'
import { gbp, type Product } from '@/lib/db'
export default function Cards({ items }: { items: Product[] }) {
  if (!items.length) return <p style={{ padding: '0 6%' }}>New pieces are on the way.</p>
  return <div className="three">{items.map(p => <article key={p.id}><Link href={`/product/${p.slug}`}><div className="ph"><img src={p.image_url} alt={p.name} /></div><h3>{p.name}</h3></Link><p>{p.category}, {gbp(p.price_pence)}</p></article>)}</div>
}

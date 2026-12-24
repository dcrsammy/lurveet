import Link from 'next/link'
import Cards from '../Cards'
import { getProducts } from '@/lib/db'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Shop' }
export default async function Shop({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const c = (await searchParams).c?.toLowerCase()
  const all = await getProducts()
  // "Women" and "Men" are product categories, set in the admin page
  const items = c === 'women' || c === 'men' ? all.filter(p => p.category.toLowerCase() === c) : all
  return <main><div className="pad" style={{ minHeight: 0 }}><h1>{c === 'women' ? 'For her' : c === 'men' ? 'For him' : 'Shop all pieces'}</h1>
    <p>{[['All', '/shop'], ['Women', '/shop?c=women'], ['Men', '/shop?c=men']].map(([t, h]) => <Link key={h} href={h} style={{ marginRight: 24, textDecoration: (c ? `/shop?c=${c}` : '/shop') === h ? 'underline' : 'none' }}>{t}</Link>)}</p></div><Cards items={items} /></main>
}

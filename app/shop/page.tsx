import Link from 'next/link'
import Cards from '../Cards'
import { getProducts } from '@/lib/products'
import { getContent } from '@/lib/site'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Shop' }
export default async function Shop({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const c = (await searchParams).c?.toLowerCase()
  const [all, content] = await Promise.all([getProducts(), getContent()])
  // "Women" and "Men" are product categories, set in the admin page
  const side = c === 'women' || c === 'men' ? c : ''
  const items = side ? all.filter(p => p.category.toLowerCase() === side) : all
  const title = side === 'women' ? 'For her' : side === 'men' ? 'For him' : 'All pieces'
  return <main>
    {side ? <div className="banner" data-hero key={side}><img src={side === 'women' ? content.film_her : content.film_him} alt="" /><h1>{title}</h1></div> : <h1 className="title">{title}</h1>}
    <p className="tabrow">{[['For her', '/shop?c=women'], ['For him', '/shop?c=men'], ['All', '/shop']].map(([t, h]) => <Link key={h} href={h} aria-current={(side ? `/shop?c=${side}` : '/shop') === h ? 'page' : undefined}>{t}</Link>)}</p>
    <Cards items={items} />
  </main>
}

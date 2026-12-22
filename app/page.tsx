import Link from 'next/link'
import Cards from './Cards'
import { getProducts } from '@/lib/db'
import { getContent } from '@/lib/site'
export const dynamic = 'force-dynamic'
export default async function Home() {
  const [items, c] = await Promise.all([getProducts(), getContent()])
  const featured = items.filter(p => p.featured)
  return (<main>
    <div className="hero"><div className="glass"><h1>{c.hero_title}</h1><p>{c.hero_text}</p><Link className="btn fill" href="/shop">{c.hero_button}</Link><Link className="btn" href="/about">{c.hero_button_2}</Link></div>
      <div className="frame"><img src={c.hero_image} alt={c.hero_title} /></div></div>
    <div className="run" aria-hidden="true"><div>{`${c.marquee} ◎ `.repeat(16)}</div></div>
    <section><div className="head"><h2>{c.products_heading}</h2></div><Cards items={(featured.length ? featured : items).slice(0, 6)} /></section>
    {c.quote && <div className="glass quote"><blockquote>“{c.quote}”</blockquote><p>Lurveet</p></div>}
  </main>)
}

import Link from 'next/link'
import Cards from './Cards'
import { getProducts } from '@/lib/db'
export const dynamic = 'force-dynamic'
export default async function Home() {
  const items = await getProducts()
  return (<main>
    <div className="hero"><div className="glass"><h1>Never one to be overlooked</h1><p>African print, cut for British days and special evenings.</p><Link className="btn fill" href="/shop">Shop the collection</Link><Link className="btn" href="/about">Our story</Link></div>
      <div className="frame"><img src="/img/hero.jpg" alt="Spiral print dress with cream coat" /></div></div>
    <div className="run" aria-hidden="true"><div>{'Lurveet ◎ Worn with presence ◎ '.repeat(16)}</div></div>
    <section><div className="head"><h2>New in</h2></div><Cards items={items.slice(0, 6)} /></section>
    <div className="glass quote"><blockquote>“Wear the print. Let the room catch up.”</blockquote><p>Lurveet</p></div>
  </main>)
}

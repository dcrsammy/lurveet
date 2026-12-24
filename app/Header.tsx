'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import BagCount from './BagCount'

// One header for every page. It is clear over a full-screen photo ([data-hero]) and solid once you scroll past it.
export default function Header({ note }: { note: string }) {
  const [menu, setMenu] = useState(false); const [past, setPast] = useState(false); const path = usePathname()
  useEffect(() => {
    const on = () => { const h = document.querySelector('[data-hero]'); setPast(!!h && h.getBoundingClientRect().bottom < 80) }
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [path])
  return <>
    <header className={past ? 'bar past' : 'bar'}>
      <button type="button" onClick={() => setMenu(true)}>Menu</button>
      <Link href="/" className="mark">Lurveet</Link>
      <span><Link href="/account">Account</Link><BagCount /></span>
      {note && <p>{note}</p>}
    </header>
    {menu && <div className="sheet" role="dialog" aria-label="Menu" onClick={() => setMenu(false)}><button type="button">Close</button>
      {[['For her', '/shop?c=women'], ['For him', '/shop?c=men'], ['All pieces', '/shop'], ['About', '/about'], ['Questions', '/faq'], ['Size guide', '/size-guide'], ['Contact', '/contact'], ['Account', '/account']].map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}</div>}
  </>
}

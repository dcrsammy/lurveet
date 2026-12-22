import './globals.css'
import Link from 'next/link'
import BagCount from './BagCount'
import { getContent } from '@/lib/site'
export const dynamic = 'force-dynamic'
export const metadata = { title: { default: 'Lurveet', template: '%s | Lurveet' }, description: 'African print, cut for British life.' }
export default async function Layout({ children }: { children: React.ReactNode }) {
  const c = await getContent()
  return (<html lang="en-GB"><head>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Jost:wght@300;400;500&display=swap" rel="stylesheet" />
  </head><body>
    <div className="top">{c.announcement && <div className="glass ship">{c.announcement}</div>}
      <nav className="glass"><Link className="logo" href="/">Lurveet</Link>
        <div><Link href="/shop">Shop</Link><Link href="/about">About</Link><Link href="/faq">Questions</Link><Link href="/contact">Contact</Link><Link href="/account">Account</Link></div>
        <BagCount /></nav></div>
    {children}
    <footer className="glass">
      <div><h3>Lurveet</h3><p>{c.footer_line}</p>{(c.instagram || c.tiktok) && <p>{c.instagram && <a href={c.instagram}>Instagram </a>}{c.tiktok && <a href={c.tiktok}>TikTok</a>}</p>}</div>
      <div><h3>Shop</h3><p><Link href="/shop">All pieces</Link><br /><Link href="/size-guide">Size guide</Link></p></div>
      <div><h3>Client care</h3><p><Link href="/delivery">Delivery and returns</Link><br /><Link href="/privacy">Privacy</Link><br /><Link href="/terms">Terms</Link></p></div>
      <div><h3>Account</h3><p><Link href="/account">Sign in</Link><br /><Link href="/bag">Your bag</Link></p></div>
    </footer>
    <div className="house">The House of Lurveet<br /><a href="https://lurveet.com">Clothing</a><a href="https://food.lurveet.com">Food</a><a href="https://gifts.lurveet.com">Gift packaging</a></div>
  </body></html>)
}

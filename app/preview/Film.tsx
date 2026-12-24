'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { gbp, type Product } from '@/lib/db'
import { useBag } from '@/lib/bag'
import type { Content } from '@/lib/content'

// The Lurveet spiral, drawn as you scroll
const spiral = Array.from({ length: 700 }, (_, i) => { const a = i / 699 * 10 * Math.PI, r = 2 + a * 1.55; return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}` }).join(' ')
const Spiral = ({ className }: { className: string }) => <svg className={className} viewBox="0 0 100 100" aria-hidden="true"><polyline points={spiral} pathLength={1} /></svg>

export default function Film({ items, c }: { items: Product[]; c: Content }) {
  const root = useRef<HTMLDivElement>(null); const [pick, setPick] = useState(0); const [menu, setMenu] = useState(false)
  const count = useBag().reduce((s, l) => s + l.q, 0)

  useEffect(() => {
    const el = root.current!; let raf = 0
    // Each [data-scroll] block gets --p, from 0 (entering) to 1 (gone)
    const tick = () => {
      el.querySelectorAll<HTMLElement>('[data-scroll]').forEach(b => {
        const r = b.getBoundingClientRect(), h = innerHeight
        const p = b.dataset.scroll === 'hero' ? -r.top / (r.height - h) : (h - r.top) / (r.height + h)
        b.style.setProperty('--p', String(Math.min(1, Math.max(0, p))))
      })
      el.classList.toggle('solid', scrollY > innerHeight * 1.4)
      raf = 0
    }
    const on = () => { raf ||= requestAnimationFrame(tick) }
    const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('on')), { threshold: .15 })
    el.querySelectorAll('.rise').forEach(x => seen.observe(x))
    el.classList.add('live'); tick()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); seen.disconnect(); cancelAnimationFrame(raf) }
  }, [])

  const moments = [[c.moment1_name, c.moment1_line, c.moment1_pieces], [c.moment2_name, c.moment2_line, c.moment2_pieces]].map(([name, line, list]) => {
    const wanted = list.split(',').map(s => s.trim().toLowerCase())
    return { name, line, pieces: items.filter(p => wanted.includes(p.name.toLowerCase())) }
  })
  const choose = (i: number) => { setPick(i); document.getElementById('moments')?.scrollIntoView({ behavior: 'smooth' }) }

  return <div className="film" ref={root}>
    <header>
      <button type="button" onClick={() => setMenu(true)}>Menu</button>
      <Link href="/preview" className="mark">Lurveet</Link>
      <span><Link href="/account">Account</Link><Link href="/bag">Bag ({count})</Link></span>
    </header>
    {menu && <div className="sheet" role="dialog" aria-label="Menu"><button type="button" onClick={() => setMenu(false)}>Close</button>
      {[['Shop', '/shop'], ['About', '/about'], ['Questions', '/faq'], ['Size guide', '/size-guide'], ['Contact', '/contact'], ['Account', '/account']].map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}</div>}

    <section className="open" data-scroll="hero">
      <div className="stage">
        <div className="pair"><img src={c.film_her} alt="Woman wearing African print" /><img src={c.film_him} alt="Man wearing an African print shirt" /></div>
        <Spiral className="draw" />
        <div className="words"><h1>{c.hero_title}</h1>
          <p>{moments.map((m, i) => <button type="button" key={i} onClick={() => choose(i)}>{m.name}</button>)}</p></div>
      </div>
    </section>

    <section className="moments" id="moments">
      <div className="tabs">{moments.map((m, i) => <button type="button" key={i} aria-pressed={pick === i} onClick={() => setPick(i)}>{m.name}</button>)}</div>
      <p className="line-text">{moments[pick].line}</p>
      <div className="slider"><div className="track" style={{ transform: `translateX(-${pick * 50}%)` }}>
        {moments.map((m, i) => <div className="rail" key={i} inert={pick !== i}>{m.pieces.length ? m.pieces.map(p => <Link key={p.id} href={`/product/${p.slug}`}><figure><img src={p.image_url} alt={p.name} /></figure><b>{p.name}</b><span>{gbp(p.price_pence)}</span></Link>) : <p>New pieces are on the way.</p>}</div>)}
      </div></div>
    </section>

    <section className="who">
      {[['Her', 'women', c.film_her], ['Him', 'men', c.film_him]].map(([t, q, src]) => <Link key={q} href={`/shop?c=${q}`} className="rise"><img src={src} alt="" /><span>For {t.toLowerCase()}</span></Link>)}
    </section>

    <section className="cloth">
      <div className="rise heading"><h2>{c.cloth_title}</h2><p>{c.cloth_line}</p></div>
      {[c.cloth_image_1, c.cloth_image_2].map((src, i) => <div className={`weave w${i}`} data-scroll="pass" key={i}><img src={src} alt="Close view of the printed fabric" /></div>)}
    </section>

    <section className="last rise"><Spiral className="seal" />
      {c.quote && <blockquote>“{c.quote}”</blockquote>}
      <Link href="/shop" className="go">{c.hero_button}</Link>
    </section>
  </div>
}

'use client'
import Link from 'next/link'
import { useState } from 'react'
import { addToBag } from '@/lib/bag'
export default function Buy({ slug, sizes }: { slug: string; sizes: string[] }) {
  const [size, setSize] = useState(sizes[0]); const [done, setDone] = useState(false)
  return <><label>Size<select value={size} onChange={e => { setSize(e.target.value); setDone(false) }}>{sizes.map(s => <option key={s}>{s}</option>)}</select></label>
    <button className="plain" onClick={() => { addToBag(slug, size); setDone(true) }}>{done ? 'Added to bag' : 'Add to bag'}</button> <Link className="btn" href="/bag">View bag</Link>
    <p><Link href="/size-guide"><u>Size guide</u></Link></p></>
}

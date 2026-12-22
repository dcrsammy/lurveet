'use client'
import { useEffect, useState } from 'react'
export type Line = { slug: string; size: string; q: number }
const read = (): Line[] => { try { return JSON.parse(localStorage.getItem('lv') || '[]') } catch { return [] } }
export function writeBag(b: Line[]) { try { localStorage.setItem('lv', JSON.stringify(b)) } catch {} ; window.dispatchEvent(new Event('bag')) }
export function addToBag(slug: string, size: string) {
  const b = read(); const x = b.find(l => l.slug === slug && l.size === size)
  if (x) x.q = Math.min(x.q + 1, 10); else b.push({ slug, size, q: 1 })
  writeBag(b)
}
export function useBag() {
  const [bag, set] = useState<Line[]>([])
  useEffect(() => { const f = () => set(read()); f(); addEventListener('bag', f); return () => removeEventListener('bag', f) }, [])
  return bag
}

import { getProducts } from '@/lib/db'
import { getContent } from '@/lib/site'
import Film from './Film'
import './film.css'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Preview', robots: { index: false } }
export default async function Page() {
  const [items, c] = await Promise.all([getProducts(), getContent()])
  return <Film items={items} c={c} />
}

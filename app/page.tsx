import { getProducts } from '@/lib/products'
import { getContent } from '@/lib/site'
import Film from './Film'
import './film.css'
export const dynamic = 'force-dynamic'
export default async function Home() {
  const [items, c] = await Promise.all([getProducts(), getContent()])
  return <Film items={items} c={c} />
}

import Cards from '../Cards'
import { getProducts } from '@/lib/db'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Shop' }
export default async function Shop() { return <main><div className="pad" style={{ minHeight: 0 }}><h1>Shop all pieces</h1></div><Cards items={await getProducts()} /></main> }

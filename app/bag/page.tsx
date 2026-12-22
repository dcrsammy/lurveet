import BagView from './BagView'
import { getProducts } from '@/lib/db'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Your bag' }
export default async function Page() { return <main className="pad"><h1>Your bag</h1><BagView products={await getProducts()} /></main> }

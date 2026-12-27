import BagView from './BagView'
import { getProducts } from '@/lib/products'
import { gbp } from '@/lib/db'
import { getContent } from '@/lib/site'
import { deliveryPence } from '@/lib/content'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Your bag' }
export default async function Page() {
  const d = deliveryPence(await getContent())
  return <main className="pad"><h1>Your bag</h1><BagView products={await getProducts()} /><p className="note">UK delivery: {d ? gbp(d) : 'free'}</p></main>
}

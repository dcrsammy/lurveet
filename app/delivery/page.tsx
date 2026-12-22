import Prose from '../Prose'
import { getContent } from '@/lib/site'
export const metadata = { title: 'Delivery and returns' }
export default async function Page() { return <main className="pad"><h1>Delivery and returns</h1><Prose text={(await getContent()).delivery_body} /></main> }

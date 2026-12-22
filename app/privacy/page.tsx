import Prose from '../Prose'
import { getContent } from '@/lib/site'
export const metadata = { title: 'Privacy' }
export default async function Page() { return <main className="pad"><h1>Privacy policy</h1><Prose text={(await getContent()).privacy_body} /></main> }

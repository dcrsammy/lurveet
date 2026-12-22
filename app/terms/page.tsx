import Prose from '../Prose'
import { getContent } from '@/lib/site'
export const metadata = { title: 'Terms' }
export default async function Page() { return <main className="pad"><h1>Terms and conditions</h1><Prose text={(await getContent()).terms_body} /></main> }

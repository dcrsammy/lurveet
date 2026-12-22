import Prose from '../Prose'
import { getContent } from '@/lib/site'
export const metadata = { title: 'About' }
export default async function Page() {
  const c = await getContent()
  return <main className="pad two"><div><h1>{c.about_title}</h1><Prose text={c.about_body} /></div><div className="frame"><img src={c.about_image} alt={c.about_title} /></div></main>
}

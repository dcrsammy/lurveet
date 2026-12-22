import { getContent } from '@/lib/site'
export const metadata = { title: 'Questions' }
export default async function Page() {
  const c = await getContent()
  return <div className="faq"><h2>Before you order</h2><div>{c.faq.map((f, i) => <details key={i}><summary>{f.q}</summary><p style={{ whiteSpace: 'pre-line' }}>{f.a}</p></details>)}</div></div>
}

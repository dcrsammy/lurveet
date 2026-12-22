import { getContent } from '@/lib/site'
export const metadata = { title: 'Size guide' }
export default async function Page() {
  const c = await getContent()
  const rows = c.sizes_table.split('\n').filter(r => r.trim()).map(r => r.split(','))
  return <main className="pad"><h1>Size guide</h1><p>{c.sizes_note}</p><table><tbody>
    <tr><th>UK size</th><th>Bust</th><th>Waist</th><th>Hips</th></tr>
    {rows.map((r, i) => <tr key={i}>{[0, 1, 2, 3].map(k => <td key={k}>{r[k]?.trim()}</td>)}</tr>)}</tbody></table></main>
}

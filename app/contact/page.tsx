import Prose from '../Prose'
import { getContent } from '@/lib/site'
export const metadata = { title: 'Contact' }
export default async function Page() {
  const c = await getContent()
  return <main className="pad"><h1>Contact us</h1><Prose text={c.contact_body} />
    {c.email && <p>Email: <a href={`mailto:${c.email}`}><u>{c.email}</u></a></p>}
    {c.phone && <p>Phone: <a href={`tel:${c.phone}`}><u>{c.phone}</u></a></p>}
    {c.whatsapp && <p><a href={`https://wa.me/${c.whatsapp.replace(/\D/g, '')}`}><u>Message us on WhatsApp</u></a></p>}
    {c.instagram && <p><a href={c.instagram}><u>Instagram</u></a></p>}
    {c.tiktok && <p><a href={c.tiktok}><u>TikTok</u></a></p>}</main>
}

import { EMAIL_FROM, SITE_URL } from './config'

type Order = { id: string; token?: string; total_pence: number; items: { name: string; size: string; q: number }[]; tracking_number?: string | null; tracking_url?: string | null }

// Returns true only if Resend accepted the message
export async function send(to: string, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY
  if (!key || !to) return false
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.EMAIL_FROM || EMAIL_FROM, to, subject, text }) })
    if (!r.ok) console.error('Resend:', r.status, await r.text())
    return r.ok
  } catch (e) { console.error('Resend:', e); return false }
}
const lines = (o: Order) => o.items.map(i => `${i.q} x ${i.name}, size ${i.size}`).join('\n')
const link = (o: Order) => o.token ? `\n\nFollow your order:\n${SITE_URL}/order/${o.token}` : ''
export const confirmation = (o: Order) => `Thank you for your order.\n\n${lines(o)}\nTotal: £${(o.total_pence / 100).toFixed(2)}${link(o)}\n\nLurveet`
export const dispatched = (o: Order) => `Your order is on its way.\n\n${lines(o)}${o.tracking_number ? `\n\nTracking number: ${o.tracking_number}` : ''}${o.tracking_url ? `\nTrack the parcel: ${o.tracking_url}` : ''}${link(o)}\n\nLurveet`

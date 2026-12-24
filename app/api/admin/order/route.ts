import { userFrom } from '@/lib/server'
import { send, dispatched } from '@/lib/email'

const from: Record<string, string[]> = { packed: ['paid'], sent: ['paid', 'packed'], delivered: ['sent'] }
const fail = (error: string, status: number) => Response.json({ error }, { status })

export async function POST(req: Request) {
  const { db, user } = await userFrom(req)
  if (!db) return fail('The server is missing its database key.', 503)
  if (!user || !(await db.from('profiles').select('is_admin').eq('id', user.id).single()).data?.is_admin) return fail('Admin sign in required.', 403)
  const b = await req.json().catch(() => null) as { id?: string; action?: string; tracking_number?: string; tracking_url?: string } | null
  if (!b?.id || !b.action) return fail('Nothing to do.', 400)
  const tracking = { tracking_number: b.tracking_number?.trim() || null, tracking_url: b.tracking_url?.trim() || null }
  if (tracking.tracking_url && !/^https?:\/\//i.test(tracking.tracking_url)) return fail('The tracking link must start with https://', 400)

  // The status condition makes a double click harmless: only the first one changes the order and emails
  let q
  if (b.action === 'save' || b.action === 'resend') q = db.from('orders').update(tracking).eq('id', b.id).in('status', ['paid', 'packed', 'sent', 'delivered'])
  else if (from[b.action]) q = db.from('orders').update(b.action === 'sent' ? { status: 'sent', ...tracking } : { status: b.action }).eq('id', b.id).in('status', from[b.action])
  else return fail('Unknown action.', 400)
  const { data, error } = await q.select('*')
  if (error) return fail(error.message, 500)
  const o = data?.[0]
  if (!o) return fail('That order has already moved on. Refresh the page.', 409)

  if (b.action !== 'sent' && b.action !== 'resend') return Response.json({ message: 'Saved.' })
  const ok = await send(o.email, 'Your Lurveet order is on its way', dispatched(o))
  return Response.json({ message: ok ? 'Saved and the customer has been emailed.' : 'Saved, but the email did not send. Check the email setup, then use "Email tracking again".' })
}

import { userFrom } from '@/lib/server'

export async function POST(req: Request) {
  const { db, user } = await userFrom(req)
  // Only an address the person has proved is theirs can collect guest orders
  if (!db || !user?.email || !user.email_confirmed_at) return Response.json({ claimed: 0 })
  const exact = user.email.replace(/[\\%_]/g, '\\$&')
  const { data } = await db.from('orders').update({ user_id: user.id }).is('user_id', null).ilike('email', exact).neq('status', 'pending').select('id')
  return Response.json({ claimed: data?.length ?? 0 })
}

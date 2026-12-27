// Server only. The shop's own database access (what the Supabase service_role key did) and
// the signed-in visitor, read from their session cookie.
import { createClient, serviceClient } from './d1/server'

export const serviceDb = () => serviceClient()
export async function userFrom(_req?: Request) {
  const [db, me] = await Promise.all([serviceClient(), createClient()])
  return { db, user: (await me.auth.getUser()).data.user }
}

import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL } from './config'

// Server only: uses the secret key
export const serviceDb = () => {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  return key ? createClient(SUPABASE_URL, key, { auth: { persistSession: false } }) : null
}
export async function userFrom(req: Request) {
  const db = serviceDb(); const token = req.headers.get('authorization')?.replace('Bearer ', '')
  if (!db || !token) return { db, user: null }
  return { db, user: (await db.auth.getUser(token)).data.user }
}

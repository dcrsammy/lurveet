// @ts-nocheck
// Server-side database clients (Cloudflare D1), with the same Supabase-style calls as before.
import { cookies, headers } from 'next/headers'
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { engine } from './config'

export async function cookieJar() {
  const store = await cookies()
  return {
    get: (name: string) => store.get(name)?.value,
    set: (name: string, value: string, options: object) => { try { store.set(name, value, options) } catch { /* read-only in Server Components */ } },
    delete: (name: string) => { try { store.delete(name) } catch { /* read-only in Server Components */ } },
  }
}
const env = async () => (await getCloudflareContext({ async: true })).env

// As the visitor (their session cookie, their permissions).
export async function createClient() {
  const h = await headers()
  return engine.client(await env(), await cookieJar(), { origin: h.get('host') ? `https://${h.get('host')}` : undefined })
}
// As the shop itself (what the Supabase service_role key used to do). Server code only.
export async function serviceClient() {
  return engine.client(await env(), null, { service: true })
}
export { engine }

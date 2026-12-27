// The browser's database API (lib/d1/browser.ts talks to this).
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { engine, cookieJar } from '@/lib/d1/server'

async function handle(request: Request) {
  const { env } = await getCloudflareContext({ async: true })
  return engine.handleApi(request, env, await cookieJar())
}
export { handle as GET, handle as POST, handle as PUT, handle as DELETE }

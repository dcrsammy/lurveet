// Serves uploaded product photos from D1.
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { engine } from '@/lib/d1/server'

export async function GET(request: Request) {
  const { env } = await getCloudflareContext({ async: true })
  return engine.serveFile(request, env)
}

// Email links: /api/auth/confirm (confirm a new account) and /api/auth/recover (password reset).
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { engine, cookieJar } from '@/lib/d1/server'

export async function GET(request: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params
  if (action !== 'confirm' && action !== 'recover') return new Response('Not found', { status: 404 })
  const { env } = await getCloudflareContext({ async: true })
  const { redirect } = await engine.authLink(request, env, await cookieJar())
  return Response.redirect(new URL(redirect, request.url).toString(), 302)
}

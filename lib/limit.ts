import { getCloudflareContext } from '@opennextjs/cloudflare'

// Per-visitor limit, using the Worker's rate limit binding. Outside Cloudflare it lets everything through.
export async function allowed(req: Request) {
  try {
    const limiter = (getCloudflareContext().env as { CHECKOUT_LIMIT?: { limit(o: { key: string }): Promise<{ success: boolean }> } }).CHECKOUT_LIMIT
    return limiter ? (await limiter.limit({ key: req.headers.get('cf-connecting-ip') ?? 'unknown' })).success : true
  } catch { return true }
}

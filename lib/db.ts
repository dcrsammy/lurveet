// Browser database client: talks to this site's own Cloudflare D1 database through /api/d1
// with the same Supabase-style calls as before. Server pages use lib/products.ts instead.
import { createClient } from './d1/browser'
import type { DbClient } from './d1/types'
// Only used in the browser; on the server this is null.
export const supabase = (typeof window === "undefined" ? null : createClient()) as unknown as DbClient

export type Product = { id: string; slug: string; name: string; category: string; description: string; price_pence: number; image_url: string; sizes: string[]; featured?: boolean }
export const gbp = (p: number) => '£' + (p / 100).toFixed(p % 100 ? 2 : 0)

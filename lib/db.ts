import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_KEY } from './config'
export const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null

export type Product = { id: string; slug: string; name: string; category: string; description: string; price_pence: number; image_url: string; sizes: string[]; featured?: boolean }
const sizes = ['8','10','12','14','16','18','20']
// Shown only until Supabase is connected
const demo: Product[] = [['spiral-dress','The spiral dress','Dresses',24500,'spiral'],['stripe-bodice','The stripe bodice','Sets',19500,'stripe'],['winter-layer','The winter layer','Layers',38000,'layer']]
  .map(([slug,name,category,price,img]) => ({ id: slug as string, slug: slug as string, name: name as string, category: category as string, description: '', price_pence: price as number, image_url: `/img/${img}.jpg`, sizes }))

export async function getProducts(): Promise<Product[]> {
  if (!supabase) return demo
  const { data, error } = await supabase.from('products').select('*').eq('active', true).order('created_at', { ascending: false })
  if (error) { console.error('Supabase products:', error.message); return [] }
  return data as Product[]
}
export const gbp = (p: number) => '£' + (p / 100).toFixed(p % 100 ? 2 : 0)

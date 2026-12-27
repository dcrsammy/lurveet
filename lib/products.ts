// Server only: products for the shop pages, read from D1.
import { createClient } from './d1/server'
import type { Product } from './db'

export async function getProducts(): Promise<Product[]> {
  const db = await createClient()
  const { data, error } = await db.from('products').select('*').eq('active', true).order('created_at', { ascending: false })
  if (error) { console.error('Products:', error.message); return [] }
  return data as Product[]
}

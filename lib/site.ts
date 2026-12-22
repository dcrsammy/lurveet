import { cache } from 'react'
import { supabase } from './db'
import { merge } from './content'

export const getContent = cache(async () => {
  if (!supabase) return merge(null)
  const { data, error } = await supabase.from('site').select('data').eq('id', 1).maybeSingle()
  if (error) console.error('Supabase site:', error.message)
  return merge(data?.data)
})

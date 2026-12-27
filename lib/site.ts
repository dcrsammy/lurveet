import { cache } from 'react'
import { createClient } from './d1/server'
import { merge } from './content'

export const getContent = cache(async () => {
  const db = await createClient()
  const { data, error } = await db.from('site').select('data').eq('id', 1).maybeSingle()
  if (error) console.error('Site content:', error.message)
  return merge(data?.data)
})

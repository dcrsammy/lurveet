import { DELIVERY_PENCE } from './config'

// Every editable word, photo and setting. These are the defaults until she saves her own.
export const defaults = {
  announcement: 'Delivering across the UK',
  delivery_pounds: String(DELIVERY_PENCE / 100),
  hero_title: 'Never one to be overlooked',
  hero_text: 'African print, cut for British days and special evenings.',
  hero_button: 'Shop the collection',
  hero_button_2: 'Our story',
  hero_image: '/img/hero.jpg',
  marquee: 'Lurveet ◎ Worn with presence',
  products_heading: 'New in',
  moment1_name: 'Day', moment1_line: 'For the school run, the office, the Saturday market.', moment1_pieces: 'The stripe bodice, The mosaic shirt, The sunbird jacket, The fern shirt, The winter layer, The kente camp shirt',
  moment2_name: 'Evening', moment2_line: 'For dinners, weddings and rooms that need waking up.', moment2_pieces: 'The spiral dress, The panel tunic, The gallery gown, The savannah shirt, The ember midi, The garden wrap dress',
  cloth_title: 'Look closer', cloth_line: 'The print is the point.', cloth_image_1: '/img/stock/w1.jpg', cloth_image_2: '/img/stock/w2.jpg',
  film_her: '/img/stock/w5.jpg', film_him: '/img/stock/m1.jpg',
  quote: 'Wear the print. Let the room catch up.',
  about_title: 'About Lurveet',
  about_body: 'Lurveet brings bold African print into British wardrobes.',
  about_image: '/img/hero.jpg',
  contact_body: 'Our contact details are coming soon.',
  email: '', phone: '', whatsapp: '', instagram: '', tiktok: '',
  faq: [
    { q: 'Where do you ship?', a: 'We deliver across the UK.' },
    { q: 'Can I have a piece made to my measurements?', a: 'Details coming soon.' },
    { q: 'How long does an order take?', a: 'Details coming soon.' },
    { q: 'Can I return an item?', a: 'Details coming soon.' },
  ],
  sizes_note: 'Measurements in centimetres.',
  sizes_table: '8,,,\n10,,,\n12,,,\n14,,,\n16,,,\n18,,,\n20,,,',
  delivery_body: 'Delivery and returns details are coming soon.',
  privacy_body: 'Our privacy policy is coming soon.',
  terms_body: 'Our terms are coming soon.',
  footer_line: 'African print, British life.',
}
export type Content = typeof defaults

// Saved values win; anything missing or of the wrong type falls back to the default
export function merge(data: unknown): Content {
  const out = { ...defaults } as Record<string, unknown>
  const d = (data ?? {}) as Record<string, unknown>
  for (const k in defaults) {
    const v = d[k]
    if (k === 'faq') { if (Array.isArray(v)) out[k] = v }
    else if (typeof v === 'string') out[k] = v
  }
  for (const k of ['instagram', 'tiktok']) if (!/^https:\/\//i.test(out[k] as string)) out[k] = ''
  return out as Content
}
export const deliveryPence = (c: Content) => {
  const n = Math.round(Number(c.delivery_pounds) * 100)
  return Number.isFinite(n) && n >= 0 ? n : DELIVERY_PENCE
}

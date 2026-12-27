// @ts-nocheck
// Who may read and change what in Lurveet's database. These rules replace the Supabase row
// level security policies.
import { createEngine } from './engine'
import { schema } from './schema'
import { EMAIL_FROM } from '../config'

export const config = {
  schema,
  cookie: 'lurveet_session',
  mailFrom: EMAIL_FROM, // emails go through Resend when RESEND_API_KEY is set (as for order emails)
  confirmRedirect: '/account',

  async isAdmin(ctx) {
    const p = await ctx.db.prepare('SELECT is_admin FROM profiles WHERE id = ?').bind(ctx.user.id).first()
    return !!p?.is_admin
  },
  // New account: a profile row. Signing up with ADMIN_EMAIL (set in Cloudflare) makes the first admin.
  async onSignup(ctx, user) {
    const admin = ctx.env.ADMIN_EMAIL && user.email.toLowerCase() === String(ctx.env.ADMIN_EMAIL).toLowerCase()
    await ctx.db.prepare('INSERT OR IGNORE INTO profiles (id, is_admin) VALUES (?, ?)').bind(user.id, admin ? 1 : 0).run()
  },

  rules: {
    products: { read: () => ['active = 1'], bool: ['active', 'featured'], json: ['sizes'] },
    profiles: { read: (ctx) => (ctx.user ? ['id = ?', ctx.user.id] : false), bool: ['is_admin'] },
    orders: { read: (ctx) => (ctx.user ? ['user_id = ?', ctx.user.id] : false), json: ['items', 'shipping'] },
    site: { read: true, json: ['data'] },
  },

  storage: {
    // Product photos: public; only admins upload (JPEG, PNG or WebP, up to 10 MB).
    products: { public: true, maxBytes: 10 * 1024 * 1024, types: ['image/jpeg', 'image/png', 'image/webp'] },
  },
}

export const engine = createEngine(config)

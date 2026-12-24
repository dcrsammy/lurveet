'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase, gbp } from '@/lib/db'
import { label } from '@/lib/status'
type Order = { id: string; total_pence: number; status: string; created_at: string; token?: string }
export default function Account() {
  const [user, setUser] = useState<User | null>(null); const [mode, setMode] = useState<'in' | 'up' | 'forgot' | 'new'>('in')
  const [msg, setMsg] = useState(''); const [orders, setOrders] = useState<Order[]>([]); const [admin, setAdmin] = useState(false)
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((ev, s) => { setUser(s?.user ?? null); if (ev === 'PASSWORD_RECOVERY') setMode('new') })
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!supabase || !user) return
    const db = supabase
    // Bring in orders placed as a guest with this email, then list everything
    db.auth.getSession()
      .then(({ data }) => fetch('/api/claim', { method: 'POST', headers: { Authorization: `Bearer ${data.session?.access_token}` } }))
      .catch(() => {})
      .then(() => db.from('orders').select('*').eq('user_id', user.id).neq('status', 'pending').order('created_at', { ascending: false }))
      .then(r => setOrders(r.data ?? []))
    supabase.from('profiles').select('is_admin').eq('id', user.id).single().then(r => setAdmin(!!r.data?.is_admin))
  }, [user])
  if (!supabase) return <main className="pad"><h1>Account</h1><p>Sign in is not connected yet.</p></main>
  const db = supabase
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); const email = String(f.get('email')), password = String(f.get('password'))
    const redirect = location.origin + '/account'
    const r = mode === 'in' ? await db.auth.signInWithPassword({ email, password })
      : mode === 'up' ? await db.auth.signUp({ email, password, options: { emailRedirectTo: redirect } })
      : mode === 'forgot' ? await db.auth.resetPasswordForEmail(email, { redirectTo: redirect })
      : await db.auth.updateUser({ password })
    if (r.error) return setMsg(r.error.message)
    setMsg(mode === 'up' || mode === 'forgot' ? 'Check your email for the link.' : mode === 'new' ? 'Password updated.' : '')
    if (mode === 'new') setMode('in')
  }
  if (user && mode !== 'new') return <main className="pad"><h1>Your account</h1><p>{user.email}</p><h2>Orders</h2>
    {orders.length ? orders.map(o => <div className="line" key={o.id}><div>{new Date(o.created_at).toLocaleDateString('en-GB')}<br />{label(o.status)}{o.token && <><br /><Link href={`/order/${o.token}`}><u>Track order</u></Link></>}</div><span>{gbp(o.total_pence)}</span></div>) : <p>No orders yet.</p>}
    <p style={{ marginTop: 24 }}>{admin && <Link className="btn fill" href="/admin">Manage the shop</Link>}<button className="link" onClick={() => db.auth.signOut()}>Sign out</button></p></main>
  return <main className="pad"><form onSubmit={submit} style={{ maxWidth: 420 }}>
    <h1>{{ in: 'Sign in', up: 'Create account', forgot: 'Reset password', new: 'New password' }[mode]}</h1>
    {mode !== 'new' && <label>Email<input name="email" type="email" required autoComplete="email" /></label>}
    {mode !== 'forgot' && <label>Password<input name="password" type="password" required minLength={8} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} /></label>}
    <button className="plain">Continue</button><p role="status">{msg}</p></form>
    <p><button className="link" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg('') }}>{mode === 'in' ? 'Create an account' : 'Back to sign in'}</button>
      {mode === 'in' && <> · <button className="link" onClick={() => setMode('forgot')}>Forgot password</button></>}</p></main>
}

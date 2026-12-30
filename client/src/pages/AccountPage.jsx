import { useEffect, useState } from 'react'
import { API } from '../api'

const field = 'w-full border border-gold bg-white px-4 py-3'

export default function AccountPage() {
  const [token, setToken] = useState(() => localStorage.getItem('userToken'))
  const [user, setUser] = useState(null)
  const [isNew, setIsNew] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [show, setShow] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  function logout() {
    localStorage.removeItem('userToken')
    setToken(null)
    setUser(null)
    // Leave nothing behind for the next person
    setForm({ name: '', email: '', password: '' })
    setShow(false)
    setMessage('')
  }

  useEffect(() => {
    if (!token) return
    fetch(`${API}/api/account/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (res.status === 401) {
          localStorage.removeItem('userToken')
          return setToken(null)
        }
        if (!res.ok) throw new Error()
        setUser(await res.json())
      })
      .catch(() => setMessage('Could not load your account. Please try again.'))
  }, [token])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch(`${API}/api/account/${isNew ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      localStorage.setItem('userToken', data.token)
      setForm({ name: '', email: '', password: '' })
      setToken(data.token)
    } catch (error) { setMessage(error.message) }
    setBusy(false)
  }

  if (token) {
    if (!user) return <p className="min-h-[60vh] py-24 text-center">{message || 'Loading…'}</p>
    return (
      <section className="mx-auto min-h-[60vh] max-w-2xl px-4 py-12">
        <h1 className="font-display text-4xl">Hello, {user.name}</h1>
        <p className="mt-1 text-sm">{user.email} · <button className="cursor-pointer underline" onClick={logout}>Log out</button></p>
        <h2 className="mt-10 font-display text-2xl">Your orders</h2>
        {!user.orders.length && <p className="mt-3">No orders yet.</p>}
        {user.orders.map((o) => (
          <article key={o._id} className="mt-3 border border-gold bg-white p-4">
            <p className="font-medium">Order {o.code} · <span className="capitalize">{o.status}</span></p>
            <p className="text-sm">{new Date(o.createdAt).toLocaleDateString('en-GB')} · Total ৳{o.total}</p>
            <p className="mt-1 text-sm">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
          </article>
        ))}
      </section>
    )
  }

  return (
    <form onSubmit={submit} className="mx-auto min-h-[60vh] max-w-sm space-y-4 px-4 py-16">
      <h1 className="text-center font-display text-4xl">{isNew ? 'Sign up' : 'Sign in'}</h1>
      <p className="text-center text-sm">Optional. You can order without an account.</p>
      {isNew && <input required minLength="2" placeholder="Name" autoComplete="name" value={form.name} onChange={change('name')} className={field} />}
      <input type="email" required placeholder="Email" autoComplete="email" value={form.email} onChange={change('email')} className={field} />
      <div className="relative">
        <input type={show ? 'text' : 'password'} required minLength="8" placeholder="Password" value={form.password}
          autoComplete={isNew ? 'new-password' : 'current-password'} onChange={change('password')} className={`${field} pr-14`} />
        <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="absolute inset-y-0 right-0 cursor-pointer px-4">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {show && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
      {message && <p role="alert" className="text-center">{message}</p>}
      <button disabled={busy} className="w-full cursor-pointer bg-espresso py-3 text-ivory">{busy ? 'Please wait…' : isNew ? 'Create account' : 'Sign in'}</button>
      <button type="button" className="w-full cursor-pointer text-sm underline" onClick={() => { setIsNew(!isNew); setMessage('') }}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
    </form>
  )
}

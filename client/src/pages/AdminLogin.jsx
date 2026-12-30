import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { API } from '../api'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      localStorage.setItem('adminToken', data.token)
      navigate('/admin/dashboard', { replace: true })
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  // Already logged in: go straight to the admin panel
  if (localStorage.getItem('adminToken')) return <Navigate to="/admin/dashboard" replace />

  const field = 'w-full border border-gold bg-white px-4 py-3'
  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-4 px-4 py-20">
      <h1 className="text-center font-display text-4xl">Admin login</h1>
      <input type="email" name="admin-email" autoComplete="off" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
      <div className="relative">
        <input type={show ? 'text' : 'password'} name="admin-password" autoComplete="new-password" required placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} className={`${field} pr-20`} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 cursor-pointer px-4">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {show && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
      {message && <p role="alert" className="text-center">{message}</p>}
      <button disabled={busy} className="w-full cursor-pointer bg-espresso py-3 text-ivory">
        {busy ? 'Please wait…' : 'Log in'}
      </button>
    </form>
  )
}

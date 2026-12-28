import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API } from '../api'

export default function Admin() {
  const navigate = useNavigate()
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    fetch(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` } })
      .then((res) => (res.ok ? setAllowed(true) : navigate('/admin/login', { replace: true })))
      .catch(() => navigate('/admin/login', { replace: true }))
  }, [navigate])

  if (!allowed) return <p className="py-24 text-center">Checking login…</p>

  function logout() {
    localStorage.removeItem('adminToken')
    navigate('/admin/login')
  }

  return (
    <section className="min-h-[60vh] px-4 py-20 text-center">
      <h1 className="font-display text-4xl">Welcome to the admin panel</h1>
      <p className="mt-3">Product management comes next.</p>
      <button onClick={logout} className="mt-8 cursor-pointer bg-espresso px-8 py-3 text-ivory">Log out</button>
    </section>
  )
}
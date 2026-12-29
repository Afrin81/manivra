import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API } from '../api'
import AdminNav from '../components/AdminNav'

const card = 'rounded-xl border border-champagne bg-white p-5 shadow-sm'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const headers = { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }
    Promise.all([fetch(`${API}/api/admin/orders`, { headers }), fetch(`${API}/api/products`)])
      .then(async ([o, p]) => {
        if (o.status === 401) {
          localStorage.removeItem('adminToken')
          return navigate('/admin/login', { replace: true })
        }
        if (!o.ok || !p.ok) throw new Error()
        setData({ orders: await o.json(), products: await p.json() })
      })
      .catch(() => setError('Could not load the dashboard. Check that the server is running.'))
  }, [navigate])

  if (!data) return <p className="py-24 text-center">{error || 'Loading…'}</p>

  const { orders, products } = data
  const low = products.filter((p) => p.stock <= 3)
  const today = new Date().toDateString()
  const stats = [
    ['New orders to confirm', orders.filter((o) => o.status === 'pending').length, '/admin/orders'],
    ['Orders today', orders.filter((o) => new Date(o.createdAt).toDateString() === today).length, '/admin/orders'],
    ['Delivered sales', `৳${orders.filter((o) => o.status === 'delivered').reduce((sum, o) => sum + o.subtotal, 0)}`, '/admin/orders?status=delivered'],
    ['Low or no stock', low.length, '/admin'],
  ]

  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <AdminNav />
      <h1 className="font-display text-4xl">Dashboard</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(([label, value, to]) => (
          <Link key={label} to={to} className={`${card} transition hover:-translate-y-1 hover:border-gold`}>
            <p className="text-sm text-taupe">{label}</p>
            <p className="mt-2 font-display text-4xl">{value}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className={card}>
          <h2 className="font-display text-2xl">Recent orders</h2>
          {orders.slice(0, 6).map((o) => (
            <p key={o._id} className="mt-3 flex justify-between gap-3 border-b border-champagne pb-2 text-sm">
              <span>#{o.orderNo} {o.name}</span><span className="capitalize">{o.status} · ৳{o.total}</span>
            </p>
          ))}
          {!orders.length && <p className="mt-3 text-sm">No orders yet.</p>}
        </div>
        <div className={card}>
          <h2 className="font-display text-2xl">Restock soon</h2>
          {low.slice(0, 6).map((p) => (
            <p key={p._id} className="mt-3 flex justify-between gap-3 border-b border-champagne pb-2 text-sm">
              <span>{p.name}</span><span>{p.stock === 0 ? 'Sold out' : `${p.stock} left`}</span>
            </p>
          ))}
          {!low.length && <p className="mt-3 text-sm">Everything is well stocked.</p>}
        </div>
      </div>
    </section>
  )
}

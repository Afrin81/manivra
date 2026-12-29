import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { API } from '../api'

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
const NEXT = { pending: ['confirmed', 'Confirm order'], confirmed: ['shipped', 'Mark shipped'], shipped: ['delivered', 'Mark delivered'] }

export default function AdminOrders() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = params.get('status') || 'pending'
  const [orders, setOrders] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [message, setMessage] = useState('')

  const request = useCallback(async (path, method = 'GET', body) => {
    const res = await fetch(`${API}/api/admin/orders${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      body: body && JSON.stringify(body),
    })
    if (res.status === 401) {
      localStorage.removeItem('adminToken')
      navigate('/admin/login', { replace: true })
    }
    const data = await res.json()
    if (!res.ok) throw new Error(data.message)
    return data
  }, [navigate])

  const load = useCallback(() => request('').then(setOrders).catch((e) => setMessage(e.message)), [request])
  useEffect(() => { load() }, [load])

  async function change(order, status) {
    if (status === 'cancelled' && !window.confirm(`Cancel order #${order.orderNo}?`)) return
    try {
      await request(`/${order._id}`, 'PATCH', { status })
      setMessage(`Order #${order.orderNo} is now ${status}`)
    } catch (e) { setMessage(e.message) }
    load()
  }

  if (!orders) return <p className="min-h-[60vh] py-24 text-center">{message || 'Loading…'}</p>

  const term = search.trim().replace('#', '').toLowerCase()
  // A search looks through every status
  const found = orders.filter((o) => (term
    ? String(o.orderNo) === term || o.code.toLowerCase().includes(term) || o.phone.includes(term) || o.name.toLowerCase().includes(term)
    : o.status === tab))
  const pages = Math.max(1, Math.ceil(found.length / 10))
  const current = Math.min(page, pages)

  return (
    <section className="mx-auto min-h-[60vh] max-w-4xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl">Orders</h1>
        <div className="flex gap-5">
          <Link to="/admin" className="underline">Products</Link>
          <button className="cursor-pointer underline" onClick={load}>Refresh</button>
        </div>
      </div>
      {message && <p role="status" className="mt-4 border border-gold bg-white p-3">{message}</p>}
      <div className="mt-6 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button key={s} onClick={() => { setParams({ status: s }, { replace: true }); setPage(1); setSearch('') }}
            className={`cursor-pointer border border-gold px-3 py-1.5 text-sm capitalize ${tab === s && !term ? 'bg-espresso text-ivory' : 'bg-white'}`}>
            {s} ({orders.filter((o) => o.status === s).length})
          </button>
        ))}
      </div>
      <input type="search" aria-label="Search orders" placeholder="Search number, code, phone or name" value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1) }} className="mt-4 w-full border border-gold bg-white px-3 py-2" />

      {found.slice((current - 1) * 10, current * 10).map((o) => (
        <article key={o._id} className="mt-4 border border-gold bg-white p-4">
          <div className="flex flex-wrap justify-between gap-2">
            <p className="font-medium">#{o.orderNo} ({o.code}) · {o.name} · <a className="underline" href={`tel:${o.phone}`}>{o.phone}</a></p>
            <p className="text-sm capitalize">{o.status} · {new Date(o.createdAt).toLocaleString('en-GB')}</p>
          </div>
          <p className="mt-2 text-sm">{o.address} ({o.area} Dhaka){o.note && ` · Note: ${o.note}`}</p>
          <ul className="mt-2 text-sm">
            {o.items.map((i) => <li key={i.productId + i.size}>{i.name} {i.size && `(${i.size})`} × {i.qty} = ৳{i.price * i.qty}</li>)}
          </ul>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <p className="mr-auto font-medium">Total ৳{o.total} (delivery ৳{o.deliveryCharge})</p>
            {NEXT[o.status] && (
              <>
                <button className="cursor-pointer bg-espresso px-4 py-2 text-sm text-ivory" onClick={() => change(o, NEXT[o.status][0])}>{NEXT[o.status][1]}</button>
                <button className="cursor-pointer text-sm underline" onClick={() => change(o, 'cancelled')}>Cancel order</button>
              </>
            )}
          </div>
        </article>
      ))}
      {!found.length && <p className="mt-8 text-center">No orders here.</p>}
      {pages > 1 && (
        <div className="mt-6 flex justify-center gap-5 text-sm">
          <button disabled={current === 1} className="cursor-pointer underline disabled:opacity-40" onClick={() => setPage(current - 1)}>Previous</button>
          <span>Page {current} of {pages}</span>
          <button disabled={current === pages} className="cursor-pointer underline disabled:opacity-40" onClick={() => setPage(current + 1)}>Next</button>
        </div>
      )}
    </section>
  )
}

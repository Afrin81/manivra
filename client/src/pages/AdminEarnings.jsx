import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API } from '../api'
import AdminNav from '../components/AdminNav'

const card = 'rounded-xl border border-champagne bg-white p-5 shadow-sm'
const sum = (list, key) => list.reduce((total, o) => total + o[key], 0)

export default function AdminEarnings() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState(null)
  const [period, setPeriod] = useState('month')
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`${API}/api/admin/orders`, { headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` } })
      .then(async (res) => {
        if (res.status === 401) {
          localStorage.removeItem('adminToken')
          return navigate('/admin/login', { replace: true })
        }
        if (!res.ok) throw new Error()
        setOrders(await res.json())
      })
      .catch(() => setError('Could not load earnings. Check that the server is running.'))
  }, [navigate])

  if (!orders) return <p className="py-24 text-center">{error || 'Loading…'}</p>

  // A delivered order's last update is the day it was delivered
  const now = new Date()
  const inPeriod = (date) => {
    const d = new Date(date)
    if (period === 'today') return d.toDateString() === now.toDateString()
    if (period === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    return true
  }
  const delivered = orders.filter((o) => o.status === 'delivered' && inPeriod(o.updatedAt))
  const coming = orders.filter((o) => o.status === 'confirmed' || o.status === 'shipped')

  const sold = {}
  delivered.forEach((o) => o.items.forEach((i) => {
    sold[i.name] ??= { qty: 0, money: 0 }
    sold[i.name].qty += i.qty
    sold[i.name].money += i.price * i.qty
  }))
  const top = Object.entries(sold).sort((a, b) => b[1].qty - a[1].qty).slice(0, 8)

  function download() {
    const rows = [['Delivered', 'Order', 'Sales', 'Delivery'],
      ...delivered.map((o) => [new Date(o.updatedAt).toLocaleDateString('en-GB'), o.orderNo, o.subtotal, o.deliveryCharge])]
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' }))
    link.download = `earnings-${period}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const stats = [
    ['Product sales (delivered)', `৳${sum(delivered, 'subtotal')}`],
    ['Delivery charges collected', `৳${sum(delivered, 'deliveryCharge')}`],
    ['Delivered orders', delivered.length],
    ['Expected from open orders', `৳${sum(coming, 'subtotal')}`],
  ]

  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <AdminNav />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl">Earnings</h1>
        <div className="flex gap-2">
          {[['today', 'Today'], ['month', 'This month'], ['all', 'All time']].map(([key, label]) => (
            <button key={key} onClick={() => setPeriod(key)}
              className={`cursor-pointer rounded-lg border border-gold px-4 py-2 text-sm ${period === key ? 'bg-espresso text-ivory' : 'bg-white'}`}>{label}</button>
          ))}
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className={card}>
            <p className="text-sm text-taupe">{label}</p>
            <p className="mt-2 font-display text-4xl">{value}</p>
          </div>
        ))}
      </div>
      <div className={`${card} mt-6`}>
        <h2 className="font-display text-2xl">Top selling products</h2>
        {top.map(([name, s]) => (
          <p key={name} className="mt-3 flex justify-between gap-3 border-b border-champagne pb-2 text-sm">
            <span>{name}</span><span>{s.qty} sold · ৳{s.money}</span>
          </p>
        ))}
        {!top.length && <p className="mt-3 text-sm">No delivered orders in this period.</p>}
      </div>
      <button onClick={download} disabled={!delivered.length} className="mt-6 cursor-pointer bg-espresso px-6 py-3 text-ivory disabled:opacity-40">Download as spreadsheet file</button>
    </section>
  )
}

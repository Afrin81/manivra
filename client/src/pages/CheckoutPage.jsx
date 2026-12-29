import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API } from '../api'
import { useCart } from '../cart'
import { useSettings } from '../settings'

export default function CheckoutPage() {
  const { items, setItems } = useCart()
  const { inside, outside } = useSettings()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', phone: '', address: '', area: 'inside', note: '' })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const charge = form.area === 'inside' ? inside : outside
  const field = 'mt-1 w-full border border-gold bg-white px-3 py-3'
  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  if (!items.length) return <p className="min-h-[60vh] py-24 text-center">Your cart is empty. <Link to="/" className="underline">Continue shopping</Link></p>

  async function order(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch(`${API}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Signed-in customers see the order in their account
          Authorization: `Bearer ${localStorage.getItem('userToken')}`,
        },
        body: JSON.stringify({ ...form, items: items.map(({ id, size, qty }) => ({ id, size, qty })) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setItems([])
      navigate('/order-success', { replace: true, state: data })
    } catch (error) {
      setMessage(error.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={order} className="mx-auto grid max-w-4xl gap-8 px-4 py-12 md:grid-cols-2">
      <div className="space-y-4">
        <h1 className="font-display text-4xl">Checkout</h1>
        <label className="block">Full name<input required minLength="2" autoComplete="name" value={form.name} onChange={change('name')} className={field} /></label>
        <label className="block">Mobile number<input required type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={change('phone')} className={field} /></label>
        <label className="block">Full address<textarea required minLength="10" rows="3" autoComplete="street-address" value={form.address} onChange={change('address')} className={field} /></label>
        <label className="block">Delivery area
          <select value={form.area} onChange={change('area')} className={field}>
            <option value="inside">Inside Dhaka (৳{inside})</option>
            <option value="outside">Outside Dhaka (৳{outside})</option>
          </select>
        </label>
        <label className="block">Order note (optional)<input value={form.note} onChange={change('note')} className={field} /></label>
      </div>
      <div className="h-fit border border-gold bg-white p-5">
        <h2 className="font-display text-2xl">Your order</h2>
        {items.map((i) => <p key={i.id + i.size} className="mt-2 flex justify-between gap-3"><span>{i.name} {i.size && `(${i.size})`} × {i.qty}</span><span>৳{i.price * i.qty}</span></p>)}
        <p className="mt-4 flex justify-between border-t border-gold pt-3"><span>Delivery</span><span>৳{charge}</span></p>
        <p className="mt-2 flex justify-between text-xl"><span>Total</span><span>৳{subtotal + charge}</span></p>
        <p className="mt-3 text-sm">Payment: Cash on Delivery</p>
        {message && <p role="alert" className="mt-3">{message}</p>}
        <button disabled={busy} className="mt-4 w-full cursor-pointer bg-espresso py-3 text-ivory">{busy ? 'Placing order…' : 'Confirm order'}</button>
      </div>
    </form>
  )
}

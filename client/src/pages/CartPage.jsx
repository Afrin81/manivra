import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { API } from '../api'
import { useCart } from '../cart'
import { useSettings } from '../settings'

export default function CartPage() {
  const { items, setItems, setQty, remove } = useCart()
  const { inside, outside } = useSettings()
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)

  // Get the latest price and stock from the database
  useEffect(() => {
    fetch(`${API}/api/products`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((products) => setItems((list) => list.flatMap((i) => {
        const p = products.find((x) => x._id === i.id)
        return p && p.stock > 0 ? [{ ...i, name: p.name, price: p.price, stock: p.stock, qty: Math.min(i.qty, p.stock) }] : []
      })))
      .catch(() => {})
  }, [setItems])

  if (!items.length) {
    return (
      <div className="min-h-[60vh] py-24 text-center">
        <p className="font-display text-3xl">Your cart is empty</p>
        <Link to="/" className="mt-6 inline-block bg-espresso px-8 py-3 text-ivory">Continue shopping</Link>
      </div>
    )
  }

  return (
    <section className="mx-auto min-h-[60vh] max-w-3xl px-4 py-12">
      <h1 className="mb-8 text-center font-display text-4xl">Your cart</h1>
      <ul className="divide-y divide-gold border-y border-gold">
        {items.map((i) => (
          <li key={i.id + i.size} className="flex gap-4 py-4">
            <Link to={`/product/${i.id}`}><img src={i.image || undefined} alt={i.name} className="h-24 w-20 bg-champagne object-cover" /></Link>
            <div className="flex-1">
              <p className="font-display text-xl">{i.name}</p>
              <p className="text-sm">{i.size && `Size ${i.size} · `}৳{i.price}</p>
              <div className="mt-2 flex items-center gap-3">
                <button aria-label="Less" className="h-8 w-8 cursor-pointer border border-gold" onClick={() => setQty(i, i.qty - 1)}>−</button>
                <span>{i.qty}</span>
                <button aria-label="More" disabled={i.qty >= i.stock} className="h-8 w-8 cursor-pointer border border-gold disabled:opacity-40" onClick={() => setQty(i, i.qty + 1)}>+</button>
                <button className="cursor-pointer text-sm underline" onClick={() => remove(i)}>Remove</button>
              </div>
            </div>
            <p>৳{i.price * i.qty}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-right text-2xl">Subtotal: ৳{total}</p>
      <p className="mt-2 text-right text-sm">Delivery: ৳{inside} inside Dhaka, ৳{outside} outside Dhaka</p>
      <div className="mt-6 text-right">
        <Link to="/checkout" className="inline-block bg-espresso px-10 py-3 text-ivory">Checkout</Link>
      </div>
    </section>
  )
}

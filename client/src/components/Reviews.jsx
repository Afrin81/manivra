import { useEffect, useState } from 'react'
import { API } from '../api'

export const Stars = ({ value }) => <span aria-label={`${value} out of 5 stars`} className="tracking-widest text-gold">{'★'.repeat(value)}{'☆'.repeat(5 - value)}</span>

export function useReviews(productId = '') {
  const [reviews, setReviews] = useState([])
  useEffect(() => {
    fetch(`${API}/api/reviews?product=${productId}`)
      .then((res) => (res.ok ? res.json() : []))
      .then(setReviews)
      .catch(() => {})
  }, [productId])
  return reviews
}

export default function Reviews({ productId }) {
  const reviews = useReviews(productId)
  const [form, setForm] = useState({ name: '', rating: 5, text: '' })
  const [message, setMessage] = useState('')
  const field = 'w-full border border-gold bg-white px-3 py-2'

  async function submit(event) {
    event.preventDefault()
    try {
      const res = await fetch(`${API}/api/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, productId }),
      })
      const data = await res.json()
      setMessage(data.message)
      if (res.ok) setForm({ name: '', rating: 5, text: '' })
    } catch { setMessage('Could not send your review. Please try again.') }
  }

  return (
    <div className="mt-16 grid gap-8 md:grid-cols-2">
      <div>
        <h2 className="font-display text-3xl">Customer reviews</h2>
        {!reviews.length && <p className="mt-4">No reviews yet. Be the first to share yours.</p>}
        {reviews.map((r) => (
          <article key={r._id} className="mt-4 border-b border-gold pb-4">
            <Stars value={r.rating} />
            <p className="mt-1">{r.text}</p>
            <p className="mt-1 text-sm text-taupe">{r.name}</p>
          </article>
        ))}
      </div>
      <form onSubmit={submit} className="h-fit space-y-3 rounded-2xl border border-gold bg-white p-5">
        <h3 className="font-display text-2xl">Write a review</h3>
        <div role="group" aria-label="Your rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-label={`${n} stars`} onClick={() => setForm({ ...form, rating: n })} className="cursor-pointer text-3xl text-gold">{n <= form.rating ? '★' : '☆'}</button>
          ))}
        </div>
        <input required minLength="2" maxLength="50" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
        <textarea required minLength="5" maxLength="600" rows="3" placeholder="What did you like?" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} className={field} />
        {message && <p role="status" className="text-sm">{message}</p>}
        <button className="cursor-pointer bg-espresso px-6 py-2 text-ivory">Send review</button>
      </form>
    </div>
  )
}

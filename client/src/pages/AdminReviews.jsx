import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API } from '../api'
import AdminNav from '../components/AdminNav'
import { Stars } from '../components/Reviews'

export default function AdminReviews() {
  const navigate = useNavigate()
  const [reviews, setReviews] = useState([])
  const [message, setMessage] = useState('')

  const call = useCallback(async (path, method = 'GET', body) => {
    const res = await fetch(`${API}/api/reviews${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      body: body && JSON.stringify(body),
    })
    if (res.status === 401) {
      localStorage.removeItem('adminToken')
      navigate('/admin/login', { replace: true })
    }
    if (!res.ok) throw new Error('Request failed')
    return res.json()
  }, [navigate])

  const load = useCallback(() => call('/all').then(setReviews).catch((e) => setMessage(e.message)), [call])
  useEffect(() => { load() }, [load])
  const act = (...args) => call(...args).then(load).catch((e) => setMessage(e.message))

  return (
    <section className="mx-auto max-w-4xl px-4 py-8">
      <AdminNav />
      <h1 className="font-display text-4xl">Reviews</h1>
      {message && <p role="status" className="mt-3">{message}</p>}
      {!reviews.length && <p className="mt-6">No reviews yet.</p>}
      {reviews.map((r) => (
        <article key={r._id} className="mt-4 rounded-xl border border-champagne bg-white p-4">
          <p><Stars value={r.rating} /> <b className="ml-2">{r.name}</b> on {r.productName}</p>
          <p className="mt-2">{r.text}</p>
          <div className="mt-3 flex items-center gap-4 text-sm">
            <span className="mr-auto">{r.approved ? 'Visible on website' : 'Waiting for approval'}</span>
            <button className="cursor-pointer bg-espresso px-4 py-2 text-ivory" onClick={() => act(`/${r._id}`, 'PATCH', { approved: !r.approved })}>{r.approved ? 'Hide' : 'Approve'}</button>
            <button className="cursor-pointer underline" onClick={() => window.confirm('Delete this review?') && act(`/${r._id}`, 'DELETE')}>Delete</button>
          </div>
        </article>
      ))}
    </section>
  )
}

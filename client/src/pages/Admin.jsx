import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API } from '../api'
import PhotoInput from '../components/PhotoInput'

const empty = { name: '', category: '', price: '', oldPrice: '', stock: '', image: '', hoverImage: '' }
const labels = { name: 'Product name', price: 'Price (৳)', oldPrice: 'Old price (optional)', stock: 'Stock' }
const field = 'w-full border border-gold bg-white px-3 py-2'

async function request(path, method = 'GET', body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
    body: body && JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) throw Object.assign(new Error(data.message), { status: res.status })
  return data
}

export default function Admin() {
  const navigate = useNavigate()
  const [products, setProducts] = useState(null)
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(empty)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const fail = useCallback((error) => {
    if (error.status === 401) navigate('/admin/login', { replace: true })
    else setMessage(error.message)
  }, [navigate])

  useEffect(() => {
    request('/api/auth/me')
      .then(() => Promise.all([request('/api/products'), request('/api/categories')]))
      .then(([p, c]) => { setProducts(p); setCategories(c) })
      .catch(fail)
  }, [fail])

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    try {
      await request(`/api/admin/products${form._id ? `/${form._id}` : ''}`, form._id ? 'PUT' : 'POST', form)
      setProducts(await request('/api/products'))
      setForm(empty)
      setMessage('Saved')
    } catch (error) { fail(error) }
    setBusy(false)
  }

  async function remove(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return
    try {
      await request(`/api/admin/products/${product._id}`, 'DELETE')
      setProducts(await request('/api/products'))
      setForm(empty)
      setMessage('Deleted')
    } catch (error) { fail(error) }
  }

  function edit(p) {
    setForm({ ...empty, ...p, oldPrice: p.oldPrice ?? '' })
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (!products) return <p className="py-24 text-center">{message || 'Loading…'}</p>

  const input = (key, type = 'text', required = true) => (
    <label className="block text-sm">{labels[key]}
      <input type={type} min="0" required={required} value={form[key]} className={field}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  )

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl">Products</h1>
        <button className="cursor-pointer underline" onClick={() => { localStorage.removeItem('adminToken'); navigate('/admin/login') }}>Log out</button>
      </div>

      <form onSubmit={save} className="mt-6 grid gap-3 sm:grid-cols-2">
        {input('name')}
        <label className="block text-sm">Category
          <select required value={form.category} className={field} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="">Choose…</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        {input('price', 'number')}
        {input('oldPrice', 'number', false)}
        {input('stock', 'number')}
        {[['image', 'Main photo'], ['hoverImage', 'Second photo (shows on hover)']].map(([key, label]) => (
          <PhotoInput key={key} label={label} value={form[key]} category={form.category} request={request}
            onUpload={(url) => setForm((f) => ({ ...f, [key]: url }))} onBusy={setBusy} onError={setMessage} />
        ))}
        <div className="flex items-end gap-4">
          <button disabled={busy} className="cursor-pointer bg-espresso px-6 py-2 text-ivory">{form._id ? 'Update product' : 'Add product'}</button>
          {form._id && <button type="button" className="cursor-pointer underline" onClick={() => setForm(empty)}>Cancel</button>}
        </div>
      </form>
      {message && <p role="status" className="mt-4">{message}</p>}

      <ul className="mt-10 divide-y divide-gold border-y border-gold">
        {products.map((p) => (
          <li key={p._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span>{p.name} · {p.category} · ৳{p.price} · stock {p.stock}</span>
            <span className="flex gap-4">
              <button className="cursor-pointer underline" onClick={() => edit(p)}>Edit</button>
              <button className="cursor-pointer underline" onClick={() => remove(p)}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
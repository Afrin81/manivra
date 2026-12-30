import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { API } from '../api'
import PhotoInput from '../components/PhotoInput'
import MorePhotos from '../components/MorePhotos'
import AdminNav from '../components/AdminNav'

const empty = { newArrival: false, images: [], bestSeller: false, description: '', sizes: '', name: '', category: '', price: '', oldPrice: '', stock: '', image: '', hoverImage: '' }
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
  // The open form is a history step, so the Back button closes it
  const open = Boolean(useLocation().state?.editing)
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const fail = useCallback((error) => {
    if (error.status === 401) {
      localStorage.removeItem('adminToken')
      navigate('/admin/login', { replace: true })
    } else setMessage(error.message)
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
      close()
      setMessage('Saved')
    } catch (error) { fail(error) }
    setBusy(false)
  }

  async function remove(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return
    try {
      await request(`/api/admin/products/${product._id}`, 'DELETE')
      setProducts(await request('/api/products'))
      close()
      setMessage('Deleted')
    } catch (error) { fail(error) }
  }

  function show() {
    if (!open) navigate('/admin', { state: { editing: true } })
  }

  function close() {
    setForm(empty)
    if (open) navigate(-1)
  }

  async function quick(p, body) {
    try {
      await request(`/api/admin/products/${p._id}`, 'PATCH', body)
      setProducts(await request('/api/products'))
      setMessage('')
    } catch (error) { fail(error) }
  }

  function edit(p) {
    setForm({ ...empty, ...p, oldPrice: p.oldPrice ?? '', sizes: (p.sizes ?? []).join(', ') })
    show()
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

  const low = (p) => p.stock <= 3
  const found = products.filter((p) =>
    (tab === 'all' || (tab === 'low' ? low(p) : p.category === tab)) &&
    p.name.toLowerCase().includes(search.trim().toLowerCase()))
  const pages = Math.max(1, Math.ceil(found.length / 10))
  const current = Math.min(page, pages)
  const tabs = [
    ['all', 'All', products.length],
    ...categories.map((c) => [c.slug, c.name, products.filter((p) => p.category === c.slug).length]),
    ['low', 'Low stock', products.filter(low).length],
  ]

  function add() {
    setForm({ ...empty, category: categories.some((c) => c.slug === tab) ? tab : '' })
    setMessage('')
    show()
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <AdminNav />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl">Products</h1>
        {!open && <button className="cursor-pointer bg-espresso px-5 py-2 text-ivory" onClick={add}>+ Add product</button>}
      </div>
      {message && <p role="status" className="mt-4 border border-gold bg-white p-3">{message}</p>}

      {open && (
        <form onSubmit={save} className="mt-6 grid gap-3 border border-gold p-4 sm:grid-cols-2">
          <h2 className="font-display text-2xl sm:col-span-2">{form._id ? 'Edit product' : 'New product'}</h2>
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
          <label className="block text-sm sm:col-span-2">Sizes (optional, separate with commas, e.g. 2.4, 2.6)
            <input value={form.sizes} className={field} onChange={(e) => setForm({ ...form, sizes: e.target.value })} />
          </label>
          <label className="block text-sm sm:col-span-2">Description (optional)
            <textarea rows="4" maxLength="3000" value={form.description} className={field} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <label className="flex cursor-pointer items-center gap-3 border border-gold bg-white p-3 sm:col-span-2">
            <input type="checkbox" checked={Boolean(form.bestSeller)} onChange={(e) => setForm({ ...form, bestSeller: e.target.checked })} />
            ★ Mark as Best seller
          </label>
          <label className="flex cursor-pointer items-center gap-3 border border-gold bg-white p-3 sm:col-span-2">
            <input type="checkbox" checked={Boolean(form.newArrival)} onChange={(e) => setForm({ ...form, newArrival: e.target.checked })} />
            Show in New Arrivals
          </label>
          <div className="grid grid-cols-2 gap-3 sm:col-span-2">
            {[['image', 'Main photo'], ['hoverImage', 'Second photo (shows on hover)']].map(([key, label]) => (
              <PhotoInput key={key} label={label} value={form[key]} category={form.category} request={request}
                onUpload={(url) => setForm((f) => ({ ...f, [key]: url }))} onBusy={setBusy} onError={setMessage} />
            ))}
            <MorePhotos photos={form.images ?? []} category={form.category} request={request} onBusy={setBusy} onMessage={setMessage}
              onChange={(update) => setForm((f) => ({ ...f, images: update(f.images ?? []) }))} />
          </div>
          <div className="flex items-center gap-5">
            <button disabled={busy} className="cursor-pointer bg-espresso px-6 py-2 text-ivory">{busy ? 'Please wait…' : form._id ? 'Update product' : 'Save product'}</button>
            <button type="button" className="cursor-pointer underline" onClick={close}>Cancel</button>
          </div>
        </form>
      )}

      <div className="mt-8 flex flex-wrap gap-2">
        {tabs.map(([key, label, count]) => (
          <button key={key} onClick={() => { setTab(key); setPage(1) }}
            className={`cursor-pointer border border-gold px-3 py-1.5 text-sm ${tab === key ? 'bg-espresso text-ivory' : 'bg-white'}`}>
            {label} ({count})
          </button>
        ))}
      </div>
      <input type="search" placeholder="Search by product name" aria-label="Search by product name" value={search}
        className={`${field} mt-4`} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />

      <ul className="mt-4 divide-y divide-gold border border-gold bg-white">
        {found.slice((current - 1) * 10, current * 10).map((p) => (
          <li key={p._id} className="flex flex-wrap items-center gap-4 p-3">
            <img src={p.image || undefined} alt="" onError={(e) => (e.target.style.visibility = 'hidden')} className="h-16 w-14 bg-champagne object-cover" />
            <div className="min-w-40 flex-1">
              <p className="font-medium">
                {p.name}
                <button aria-pressed={Boolean(p.bestSeller)} title="Best seller" aria-label="Best seller" onClick={() => quick(p, { bestSeller: !p.bestSeller })}
                  className="ml-2 cursor-pointer text-xl text-gold">{p.bestSeller ? '★' : '☆'}</button>
                <button aria-pressed={Boolean(p.newArrival)} title="Show in New Arrivals" onClick={() => quick(p, { newArrival: !p.newArrival })}
                  className={`ml-3 cursor-pointer rounded-full border border-gold px-2 py-0.5 text-xs ${p.newArrival ? 'bg-espresso text-ivory' : ''}`}>New</button>
              </p>
              <p className="text-sm capitalize">{categories.find((c) => c.slug === p.category)?.name ?? p.category} · ৳{p.price}</p>
            </div>
            <span className="flex items-center gap-1">
              <button aria-label="Reduce stock" className="h-7 w-7 cursor-pointer border border-gold" onClick={() => quick(p, { stockChange: -1 })}>−</button>
              <span className={`min-w-20 px-2 py-1 text-center text-xs ${low(p) ? 'bg-espresso text-ivory' : 'bg-champagne'}`}>
                {p.stock === 0 ? 'Sold out' : `${p.stock} in stock`}
              </span>
              <button aria-label="Add stock" className="h-7 w-7 cursor-pointer border border-gold" onClick={() => quick(p, { stockChange: 1 })}>+</button>
            </span>
            <button className="cursor-pointer border border-gold px-3 py-1 text-sm" onClick={() => edit(p)}>Edit</button>
            <button className="cursor-pointer text-sm underline" onClick={() => remove(p)}>Delete</button>
          </li>
        ))}
        {!found.length && <li className="p-6 text-center">No products found.</li>}
      </ul>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-5 text-sm">
          <button disabled={current === 1} className="cursor-pointer underline disabled:opacity-40" onClick={() => setPage(current - 1)}>Previous</button>
          <span>Page {current} of {pages}</span>
          <button disabled={current === pages} className="cursor-pointer underline disabled:opacity-40" onClick={() => setPage(current + 1)}>Next</button>
        </div>
      )}
    </section>
  )
}

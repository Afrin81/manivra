import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { API } from '../api'
import PhotoInput from '../components/PhotoInput'
import { useCategories } from '../categories'
import AdminNav from '../components/AdminNav'

export default function AdminCategories() {
  const navigate = useNavigate()
  const { categories, reload } = useCategories()
  const [form, setForm] = useState({ name: '', image: '' })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  if (!localStorage.getItem('adminToken')) return <Navigate to="/admin/login" replace />

  async function request(path, method, body) {
    const res = await fetch(`${API}${path}`, {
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
  }

  async function run(path, method, body) {
    setBusy(true)
    try {
      await request(`/api/admin/categories${path}`, method, body)
      await reload()
      setForm({ name: '', image: '' })
      setMessage(method === 'DELETE' ? 'Deleted' : 'Saved')
    } catch (error) { setMessage(error.message) }
    setBusy(false)
  }

  return (
    <section className="mx-auto min-h-[60vh] max-w-3xl px-4 py-12">
      <AdminNav />
      <h1 className="font-display text-4xl">Categories</h1>
      {message && <p role="status" className="mt-4 border border-gold bg-white p-3">{message}</p>}
      <form className="mt-6 space-y-3 border border-gold p-4"
        onSubmit={(e) => { e.preventDefault(); run(form.slug ? `/${form.slug}` : '', form.slug ? 'PUT' : 'POST', form) }}>
        <h2 className="font-display text-2xl">{form.slug ? 'Edit category' : 'New category'}</h2>
        <input required maxLength="40" aria-label="Category name" placeholder="Category name" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-gold bg-white px-3 py-2" />
        <PhotoInput label="Category photo" value={form.image} category="categories" request={request}
          onUpload={(image) => setForm((f) => ({ ...f, image }))} onBusy={setBusy} onError={setMessage} />
        <button disabled={busy} className="cursor-pointer bg-espresso px-6 py-2 text-ivory">{busy ? 'Please wait…' : 'Save category'}</button>
        {form.slug && <button type="button" className="ml-4 cursor-pointer underline" onClick={() => setForm({ name: '', image: '' })}>Cancel</button>}
      </form>
      <ul className="mt-6 divide-y divide-gold border border-gold bg-white">
        {categories.map((c) => (
          <li key={c.slug} className="flex items-center gap-4 p-3">
            <img key={c.image} src={c.image || undefined} alt="" className="h-16 w-14 bg-champagne object-cover" />
            <p className="flex-1 font-medium">{c.name}</p>
            <button className="cursor-pointer border border-gold px-3 py-1 text-sm"
              onClick={() => { setForm({ name: c.name, image: c.image ?? '', slug: c.slug }); window.scrollTo(0, 0) }}>Edit</button>
            <button disabled={busy} className="cursor-pointer text-sm underline"
              onClick={() => window.confirm(`Delete "${c.name}"?`) && run(`/${c.slug}`, 'DELETE')}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

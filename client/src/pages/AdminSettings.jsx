import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { API } from '../api'
import PhotoInput from '../components/PhotoInput'
import { useSettings } from '../settings'

const field = 'mt-1 w-full border border-gold bg-white px-3 py-2'

function Form({ settings }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(() => ({
    offer: settings.offer, inside: settings.inside, outside: settings.outside,
    slides: [0, 1, 2].map((i) => settings.slides[i] ?? { image: '', title: '', link: '/category/necklace' }),
  }))
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function request(path, method, body) {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      body: JSON.stringify(body),
    })
    if (res.status === 401) {
      localStorage.removeItem('adminToken')
      navigate('/admin/login', { replace: true })
    }
    const data = await res.json()
    if (!res.ok) throw new Error(data.message)
    return data
  }

  const slide = (i, key, value) => setForm((f) => ({ ...f, slides: f.slides.map((s, n) => (n === i ? { ...s, [key]: value } : s)) }))

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    try {
      settings.apply(await request('/api/settings', 'PUT', form))
      setMessage('Saved. The website is updated.')
    } catch (error) { setMessage(error.message) }
    setBusy(false)
  }

  const input = (key, label, type = 'text') => (
    <label className="block text-sm">{label}
      <input type={type} min="0" required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={field} />
    </label>
  )

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-4 px-4 py-12">
      <div className="flex justify-between gap-3">
        <h1 className="font-display text-4xl">Settings</h1>
        <Link to="/admin" className="underline">Products</Link>
      </div>
      {input('offer', 'Offer bar text')}
      {input('inside', 'Delivery inside Dhaka (৳)', 'number')}
      {input('outside', 'Delivery outside Dhaka (৳)', 'number')}
      {form.slides.map((s, i) => (
        <fieldset key={i} className="space-y-2 border border-gold p-3">
          <legend className="px-2">Banner {i + 1}</legend>
          <PhotoInput label="Wide photo" value={s.image} category="banners" request={request}
            onUpload={(url) => slide(i, 'image', url)} onBusy={setBusy} onError={setMessage} />
          <label className="block text-sm">Headline<input maxLength="80" value={s.title} onChange={(e) => slide(i, 'title', e.target.value)} className={field} /></label>
          <label className="block text-sm">Button opens
            <select value={s.link} onChange={(e) => slide(i, 'link', e.target.value)} className={field}>
              {['necklace', 'bangles', 'earrings', 'rings', 'bracelet'].map((c) => <option key={c} value={`/category/${c}`}>{c}</option>)}
            </select>
          </label>
          <button type="button" className="cursor-pointer text-sm underline" onClick={() => { slide(i, 'image', ''); slide(i, 'title', '') }}>Clear banner</button>
        </fieldset>
      ))}
      {message && <p role="status" className="border border-gold bg-white p-3">{message}</p>}
      <button disabled={busy} className="cursor-pointer bg-espresso px-8 py-3 text-ivory">{busy ? 'Please wait…' : 'Save settings'}</button>
    </form>
  )
}

export default function AdminSettings() {
  const settings = useSettings()
  if (!localStorage.getItem('adminToken')) return <Navigate to="/admin/login" replace />
  // The key reloads the form once saved settings arrive
  return <Form key={JSON.stringify([settings.offer, settings.inside, settings.outside, settings.slides])} settings={settings} />
}

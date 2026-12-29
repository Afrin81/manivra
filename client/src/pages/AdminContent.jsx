import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { API } from '../api'
import AdminNav from '../components/AdminNav'
import PhotoInput from '../components/PhotoInput'
import { useSettings } from '../settings'

const field = 'mt-1 w-full border border-gold bg-white px-3 py-2'
const fields = [['whatsapp', 'WhatsApp number (01…)'], ['phone', 'Phone'], ['email', 'Email'], ['facebook', 'Facebook link (https://…)'], ['instagram', 'Instagram link (https://…)'], ['tiktok', 'TikTok link (https://…)'],
  ['address', 'Address'], ['footerNote', 'Footer line'], ['storyTitle', 'Story title'], ['storyQuote', 'Story quote']]

function Form({ settings }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(settings.content)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))
  const setPage = (slug, key, value) => setForm((f) => ({ ...f, pages: { ...f.pages, [slug]: { ...f.pages[slug], [key]: value } } }))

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

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    try {
      settings.apply(await request('/api/settings/content', 'PUT', form))
      setMessage('Saved. The website is updated.')
    } catch (error) { setMessage(error.message) }
    setBusy(false)
  }

  const photo = (key, label) => (
    <PhotoInput label={label} value={form[key]} category="content" request={request}
      onUpload={(url) => set(key, url)} onBusy={setBusy} onError={setMessage} />
  )
  const area = (label, value, onChange, rows = 4) => (
    <label className="block text-sm">{label}<textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} className={field} /></label>
  )

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-4 px-4 py-12">
      <AdminNav />
      <h1 className="font-display text-4xl">Content</h1>
      <div className="grid grid-cols-2 gap-3">{photo('logo', 'Logo')}{photo('storyImage', 'Story photo')}</div>
      {fields.map(([key, label]) => (
        <label key={key} className="block text-sm">{label}<input value={form[key]} onChange={(e) => set(key, e.target.value)} className={field} /></label>
      ))}
      {area('Story text', form.storyText, (v) => set('storyText', v))}
      {area('Highlights strip (one per line)', form.highlights, (v) => set('highlights', v), 3)}
      {Object.entries(form.pages).map(([slug, page]) => (
        <details key={slug} className="border border-gold p-3">
          <summary className="cursor-pointer">Page: {page.title || slug}</summary>
          <label className="mt-3 block text-sm">Title<input value={page.title} onChange={(e) => setPage(slug, 'title', e.target.value)} className={field} /></label>
          {area('Text (leave an empty line between paragraphs)', page.text, (v) => setPage(slug, 'text', v), 8)}
        </details>
      ))}
      {message && <p role="status" className="border border-gold bg-white p-3">{message}</p>}
      <button disabled={busy} className="cursor-pointer bg-espresso px-8 py-3 text-ivory">{busy ? 'Please wait…' : 'Save content'}</button>
    </form>
  )
}

export default function AdminContent() {
  const settings = useSettings()
  if (!localStorage.getItem('adminToken')) return <Navigate to="/admin/login" replace />
  return <Form key={JSON.stringify(settings.content)} settings={settings} />
}

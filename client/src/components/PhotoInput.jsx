export default function PhotoInput({ label, value, category, request, onUpload, onBusy, onError }) {
  async function upload(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    if (file.size > 10 * 1024 * 1024) return onError('Photo must be smaller than 10 MB')
    onBusy(true)
    try {
      const { url, fields } = await request('/api/admin/uploads/sign', 'POST', { category })
      const body = new FormData()
      Object.entries({ ...fields, file }).forEach(([key, v]) => body.append(key, v))
      const res = await fetch(url, { method: 'POST', body })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error?.message || 'Upload failed')
      // Resize and compress automatically
      onUpload(data.secure_url.replace('/upload/', '/upload/c_limit,w_1200,f_auto,q_auto/'))
      onError('Photo uploaded')
    } catch (error) {
      onError(error.message)
    }
    onBusy(false)
  }

  return (
    <label className="block cursor-pointer border border-dashed border-gold bg-white p-3 text-center text-sm">
      {label}
      {value && <img src={value} alt="" className="mx-auto mt-2 h-40 object-cover" />}
      <span className="mt-2 block underline">{!category ? 'Choose a category first' : value ? 'Change photo' : 'Choose photo'}</span>
      <input type="file" accept="image/jpeg,image/png,image/webp" disabled={!category} onChange={upload} className="sr-only" />
    </label>
  )
}
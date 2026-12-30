export default function MorePhotos({ photos, category, request, onChange, onBusy, onMessage }) {
  async function upload(event) {
    const files = [...event.target.files]
    event.target.value = ''
    onBusy(true)
    let done = 0
    try {
      for (const file of files) {
        if (file.size > 10 * 1024 * 1024) throw new Error(`${file.name} is bigger than 10 MB`)
        const { url, fields } = await request('/api/admin/uploads/sign', 'POST', { category })
        const body = new FormData()
        Object.entries({ ...fields, file }).forEach(([key, value]) => body.append(key, value))
        const res = await fetch(url, { method: 'POST', body })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error?.message || 'Upload failed')
        const photo = data.secure_url.replace('/upload/', '/upload/c_limit,w_1200,f_auto,q_auto/')
        onChange((list) => [...list, photo])
        done += 1
        onMessage(`Uploaded ${done} of ${files.length}`)
      }
    } catch (error) { onMessage(error.message) }
    onBusy(false)
  }

  return (
    <div className="border border-dashed border-gold bg-white p-3 text-sm sm:col-span-2">
      <p>More photos (shown on the product page only)</p>
      <div className="mt-2 flex flex-wrap gap-3">
        {photos.map((src) => (
          <div key={src} className="text-center">
            <img src={src} alt="" className="h-24 w-20 object-cover" />
            <button type="button" className="cursor-pointer underline" onClick={() => onChange((list) => list.filter((x) => x !== src))}>Remove</button>
          </div>
        ))}
        <label className="grid h-24 w-20 cursor-pointer place-items-center border border-gold text-center">
          {category ? '+ Add' : 'Choose category first'}
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={!category} onChange={upload} className="sr-only" />
        </label>
      </div>
    </div>
  )
}

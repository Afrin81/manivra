import { Router } from 'express'
import { createHash } from 'node:crypto'
import { requireAdmin } from './auth.js'

// Cloudinary signature: sorted settings + secret
function sign(params) {
  const text = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&')
  return createHash('sha1').update(text + process.env.CLOUDINARY_API_SECRET).digest('hex')
}

const cloud = () => `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image`

export async function deletePhoto(url) {
  const publicId = url?.match(/res\.cloudinary\.com\/.*\/upload\/(?:[^/]*,[^/]*\/)?v\d+\/(.+)\.\w+$/)?.[1]
  if (!publicId) return
  const params = { public_id: decodeURIComponent(publicId), timestamp: Math.floor(Date.now() / 1000) }
  const body = new URLSearchParams({ ...params, api_key: process.env.CLOUDINARY_API_KEY, signature: sign(params) })
  await fetch(`${cloud()}/destroy`, { method: 'POST', body }).catch((error) => console.error(error))
}

const router = Router()

router.post('/sign', requireAdmin, (req, res) => {
  const category = String(req.body?.category ?? '')
  if (!/^[a-z0-9-]+$/.test(category)) return res.status(400).json({ message: 'Choose a category first' })
  const params = { allowed_formats: 'jpg,jpeg,png,webp', folder: `manivra/products/${category}`, timestamp: Math.floor(Date.now() / 1000) }
  res.json({ url: `${cloud()}/upload`, fields: { ...params, api_key: process.env.CLOUDINARY_API_KEY, signature: sign(params) } })
})

export default router
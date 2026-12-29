import { Router } from 'express'
import Settings from '../models/Settings.js'
import { requireAdmin } from './auth.js'

const router = Router()

router.get('/', async (req, res) => res.json((await Settings.findOne()) ?? {}))

router.put('/', requireAdmin, async (req, res) => {
  const body = req.body ?? {}
  const inside = Number(body.inside)
  const outside = Number(body.outside)
  if (!(inside >= 0) || !(outside >= 0)) return res.status(400).json({ message: 'Enter valid delivery charges' })
  const slides = (Array.isArray(body.slides) ? body.slides : []).slice(0, 3)
    .filter((s) => s?.image && s?.title)
    .map((s) => ({ image: String(s.image), title: String(s.title).slice(0, 80), link: /^\/(?!\/)/.test(s.link) ? s.link : '/' }))
  const data = { offer: String(body.offer ?? '').trim().slice(0, 120), inside, outside, slides }
  res.json(await Settings.findOneAndUpdate({}, data, { upsert: true, returnDocument: 'after' }))
})

router.put('/content', requireAdmin, async (req, res) => {
  const body = req.body ?? {}
  const text = (value, max) => String(value ?? '').trim().slice(0, max)
  const content = {}
  const keys = ['logo', 'tiktok', 'whatsapp', 'phone', 'email', 'facebook', 'instagram', 'address', 'footerNote', 'highlights', 'storyTitle', 'storyQuote', 'storyText', 'storyImage']
  for (const key of keys) content[key] = text(body[key], 600)
  for (const key of ['facebook', 'instagram', 'tiktok']) {
    if (content[key] && !content[key].startsWith('https://')) return res.status(400).json({ message: 'Social links must start with https://' })
  }
  content.pages = {}
  for (const key of ['about', 'contact', 'returns', 'privacy', 'terms']) {
    content.pages[key] = { title: text(body.pages?.[key]?.title, 60), text: text(body.pages?.[key]?.text, 5000) }
  }
  res.json(await Settings.findOneAndUpdate({}, { content }, { upsert: true, returnDocument: 'after' }))
})

export default router

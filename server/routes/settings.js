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

export default router

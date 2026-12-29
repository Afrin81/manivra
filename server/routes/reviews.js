import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import Review from '../models/Review.js'
import Product from '../models/Product.js'
import { requireAdmin } from './auth.js'

const router = Router()
const limiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, message: { message: 'Too many reviews. Try again later.' } })
const validId = (id) => /^[a-f0-9]{24}$/i.test(id)

router.get('/', async (req, res) => {
  const filter = { approved: true }
  if (validId(req.query.product)) filter.productId = req.query.product
  res.json(await Review.find(filter).sort('-createdAt').limit(30))
})

router.post('/', limiter, async (req, res) => {
  const name = String(req.body?.name ?? '').trim().slice(0, 50)
  const text = String(req.body?.text ?? '').trim().slice(0, 600)
  const rating = Number(req.body?.rating)
  const product = validId(req.body?.productId) && (await Product.findById(req.body.productId))
  if (!product || name.length < 2 || text.length < 5 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Add your name, a star rating and a few words' })
  }
  await Review.create({ productId: product.id, productName: product.name, name, rating, text })
  res.status(201).json({ message: 'Thank you! Your review will appear after it is checked.' })
})

router.get('/all', requireAdmin, async (req, res) => res.json(await Review.find().sort('approved -createdAt').limit(300)))

router.patch('/:id', requireAdmin, async (req, res) => {
  if (validId(req.params.id)) await Review.updateOne({ _id: req.params.id }, { approved: req.body?.approved === true })
  res.json({ message: 'Saved' })
})

router.delete('/:id', requireAdmin, async (req, res) => {
  if (validId(req.params.id)) await Review.deleteOne({ _id: req.params.id })
  res.json({ message: 'Deleted' })
})

export default router

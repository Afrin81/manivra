import { Router } from 'express'
import Category from '../models/Category.js'
import Product from '../models/Product.js'
import { requireAdmin } from './auth.js'
import { deletePhoto } from './uploads.js'

const router = Router()
router.use(requireAdmin)
const clean = (body) => ({ name: String(body?.name ?? '').trim().slice(0, 40), image: String(body?.image ?? '') })

router.post('/', async (req, res) => {
  const { name, image } = clean(req.body)
  if (!name) return res.status(400).json({ message: 'Enter a category name' })
  // The web address part. Names in other alphabets get a generated one.
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `c-${Date.now()}`
  if (await Category.exists({ slug })) return res.status(409).json({ message: 'This category already exists' })
  res.status(201).json(await Category.create({ name, slug, image }))
})

// Renaming keeps the web address, so products and shared links keep working
router.put('/:slug', async (req, res) => {
  const data = clean(req.body)
  if (!data.name) return res.status(400).json({ message: 'Enter a category name' })
  const old = await Category.findOne({ slug: req.params.slug })
  if (!old) return res.status(404).json({ message: 'Category not found' })
  await Category.updateOne({ _id: old._id }, data)
  if (old.image !== data.image) await deletePhoto(old.image)
  res.json({ message: 'Saved' })
})

router.delete('/:slug', async (req, res) => {
  const count = await Product.countDocuments({ category: req.params.slug })
  if (count) return res.status(409).json({ message: `Move or delete its ${count} product(s) first` })
  const old = await Category.findOneAndDelete({ slug: req.params.slug })
  if (old) await deletePhoto(old.image)
  res.json({ message: 'Deleted' })
})

export default router

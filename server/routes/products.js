import { Router } from 'express'
import mongoose from 'mongoose'
import Product from '../models/Product.js'
import Category from '../models/Category.js'
import { requireAdmin } from './auth.js'
import { deletePhoto } from './uploads.js'

const router = Router()
router.use(requireAdmin)

// Accept only known fields and check them
async function readProduct(body = {}) {
  const name = String(body.name ?? '').trim()
  const category = String(body.category ?? '')
  const price = Number(body.price)
  const oldPrice = body.oldPrice ? Number(body.oldPrice) : null
  const stock = Number(body.stock)
  if (!name) return { error: 'Enter a product name' }
  if (!(await Category.exists({ slug: category }))) return { error: 'Choose a category' }
  if (!(price > 0)) return { error: 'Price must be more than 0' }
  if (oldPrice !== null && !(oldPrice >= price)) return { error: 'Old price cannot be less than price' }
  if (!Number.isInteger(stock) || stock < 0) return { error: 'Stock must be 0 or more' }
  const description = String(body.description ?? '').trim().slice(0, 3000)
  const sizes = String(body.sizes ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  const images = (Array.isArray(body.images) ? body.images : []).slice(0, 30).map(String)
  return { data: { newArrival: body.newArrival === true, images, bestSeller: body.bestSeller === true, description, sizes, name, category, price, oldPrice, stock, image: String(body.image ?? ''), hoverImage: String(body.hoverImage ?? '') } }
}

// Remove photos that no product uses any more
async function cleanUp(old) {
  for (const url of [old.image, old.hoverImage, ...(old.images ?? [])]) {
    if (url && !(await Product.exists({ $or: [{ image: url }, { hoverImage: url }, { images: url }] }))) await deletePhoto(url)
  }
}

router.post('/', async (req, res) => {
  const { data, error } = await readProduct(req.body)
  if (error) return res.status(400).json({ message: error })
  res.status(201).json(await Product.create(data))
})

router.put('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Product not found' })
  const { data, error } = await readProduct(req.body)
  if (error) return res.status(400).json({ message: error })
  const old = await Product.findById(req.params.id)
  const product = await Product.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after', runValidators: true })
  if (!product) return res.status(404).json({ message: 'Product not found' })
  if (old) await cleanUp(old)
  res.json(product)
})

// One-click changes from the product list
router.patch('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Product not found' })
  const { bestSeller, newArrival, stockChange } = req.body ?? {}
  const filter = { _id: req.params.id }
  const update = {}
  if (typeof bestSeller === 'boolean') update.$set = { bestSeller }
  if (typeof newArrival === 'boolean') update.$set = { ...update.$set, newArrival }
  if (stockChange === 1 || stockChange === -1) {
    update.$inc = { stock: stockChange }
    if (stockChange < 0) filter.stock = { $gt: 0 }
  }
  await Product.updateOne(filter, update)
  res.json({ message: 'Saved' })
})

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Product not found' })
  const old = await Product.findByIdAndDelete(req.params.id)
  if (old) await cleanUp(old)
  res.json({ message: 'Deleted' })
})

export default router

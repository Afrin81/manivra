import { Router } from 'express'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import { requireAdmin } from './auth.js'
import { sendToSheet } from '../sheet.js'

// Which status can follow which
const NEXT = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
}

const router = Router()
router.use(requireAdmin)

router.get('/', async (req, res) => {
  res.json(await Order.find().sort('-createdAt').limit(1000))
})

router.patch('/:id', async (req, res) => {
  const status = String(req.body?.status ?? '')
  const from = Object.keys(NEXT).filter((key) => NEXT[key].includes(status))
  if (!/^[a-f0-9]{24}$/i.test(req.params.id) || !from.length) return res.status(400).json({ message: 'Not allowed' })
  // Only changes if the order is still in an allowed status, so it cannot run twice
  const order = await Order.findOneAndUpdate({ _id: req.params.id, status: { $in: from } }, { status }, { returnDocument: 'after' })
  if (!order) return res.status(409).json({ message: 'This order was already changed. Refresh the page.' })
  if (status === 'cancelled') {
    await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.productId }, { $inc: { stock: i.qty } })))
  }
  sendToSheet(order)
  res.json(order)
})

export default router
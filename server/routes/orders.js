import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import Order, { Counter } from '../models/Order.js'
import Product from '../models/Product.js'
import Settings from '../models/Settings.js'
import { readUser } from './account.js'
import { sendToSheet } from '../sheet.js'

const DELIVERY = { inside: 70, outside: 120 }
const router = Router()
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { message: 'Too many orders. Please try later.' } })
const text = (value, max) => String(value ?? '').trim().slice(0, max)

router.post('/', limiter, async (req, res) => {
  const body = req.body ?? {}
  const name = text(body.name, 80)
  const phone = text(body.phone, 20).replace(/[\s-]/g, '')
  const address = text(body.address, 400)
  const cart = Array.isArray(body.items) ? body.items.slice(0, 30) : []
  const fail = (message) => res.status(400).json({ message })

  if (name.length < 2) return fail('Enter your name')
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(phone)) return fail('Enter a valid mobile number')
  if (address.length < 10) return fail('Enter your full address')
  if (!Object.hasOwn(DELIVERY, body.area)) return fail('Choose a delivery area')
  if (!cart.length) return fail('Your cart is empty')

  if (cart.some((line) => Number(line?.qty) > 10)) return fail('You can order up to 10 of each item. For more, please contact us.')

  const items = []
  const restore = () => Promise.all(items.map((i) => Product.updateOne({ _id: i.productId }, { $inc: { stock: i.qty } })))

  try {
    for (const line of cart) {
      const qty = Number(line?.qty)
      const size = text(line?.size, 20)
      // Take stock only if enough is left. Prices come from the database.
      const product = /^[a-f0-9]{24}$/i.test(line?.id) && Number.isInteger(qty) && qty > 0
        ? await Product.findOneAndUpdate({ _id: line.id, stock: { $gte: qty } }, { $inc: { stock: -qty } })
        : null
      if (product) items.push({ productId: product.id, name: product.name, size, price: product.price, qty })
      if (!product || (product.sizes.length && !product.sizes.includes(size))) {
        await restore()
        return fail('An item is no longer available. Please check your cart.')
      }
    }
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0)
    const saved = await Settings.findOne()
    const deliveryCharge = saved?.[body.area] ?? DELIVERY[body.area]
    const counter = await Counter.findByIdAndUpdate('order', { $inc: { value: 1 } }, { upsert: true, returnDocument: 'after' })
    const order = await Order.create({
      userId: readUser(req)?.id, orderNo: counter.value, name, phone, address, note: text(body.note, 300), area: body.area,
      items, subtotal, deliveryCharge, total: subtotal + deliveryCharge,
    })
    sendToSheet(order) // no waiting, so checkout stays fast
    // Details for the customer's order slip
    const { code, createdAt, total } = order
    res.status(201).json({ code, createdAt, name, phone, address, items, subtotal, deliveryCharge, total })
  } catch (error) {
    await restore()
    throw error
  }
})

export default router

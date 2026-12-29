import mongoose from 'mongoose'
import { createHash } from 'node:crypto'

// Keeps the serial order number: 1, 2, 3...
export const Counter = mongoose.model('Counter', new mongoose.Schema({ _id: String, value: Number }))

const orderSchema = new mongoose.Schema({
  orderNo: { type: Number, unique: true },
  userId: String,
  name: String,
  phone: String,
  address: String,
  note: String,
  area: { type: String, enum: ['inside', 'outside'] },
  items: [{ _id: false, productId: String, name: String, size: String, price: Number, qty: Number }],
  subtotal: Number,
  deliveryCharge: Number,
  total: Number,
  status: { type: String, enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
}, { timestamps: true, toJSON: { virtuals: true } })

// Code shown to customers, so they cannot count the orders
orderSchema.virtual('code').get(function () {
  return `MN-${createHash('sha1').update(String(this._id)).digest('hex').slice(0, 8).toUpperCase()}`
})

export default mongoose.model('Order', orderSchema)

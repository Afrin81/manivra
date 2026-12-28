import mongoose from 'mongoose'

// Keeps the serial order number: 1, 2, 3...
export const Counter = mongoose.model('Counter', new mongoose.Schema({ _id: String, value: Number }))

const orderSchema = new mongoose.Schema({
  orderNo: { type: Number, unique: true },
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
}, { timestamps: true })

export default mongoose.model('Order', orderSchema)
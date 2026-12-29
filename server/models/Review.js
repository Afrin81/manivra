import mongoose from 'mongoose'

export default mongoose.model('Review', new mongoose.Schema({
  productId: String,
  productName: String,
  name: String,
  rating: { type: Number, min: 1, max: 5 },
  text: String,
  approved: { type: Boolean, default: false },
}, { timestamps: true }))

import mongoose from 'mongoose'

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  oldPrice: { type: Number, min: 0 },
  stock: { type: Number, default: 0, min: 0 },
  description: { type: String, maxlength: 3000 },
  sizes: [String],
  images: [String],
  newArrival: { type: Boolean, default: false },
  bestSeller: { type: Boolean, default: false },
  image: String,
  hoverImage: String,
}, { timestamps: true })

export default mongoose.model('Product', productSchema)

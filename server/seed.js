// Adds sample data. Safe to run again: it will not make copies.
import mongoose from 'mongoose'
import { connectDB } from './db.js'
import Category from './models/Category.js'
import Product from './models/Product.js'

await connectDB()

for (const name of ['Necklace', 'Bangles', 'Earrings', 'Rings', 'Bracelet']) {
  const slug = name.toLowerCase()
  await Category.updateOne({ slug }, { name, slug, image: `/images/${slug}.jpg` }, { upsert: true })
}

const samples = [
  ['Pearl Necklace', 'necklace', 650, 800],
  ['Golden Bangles', 'bangles', 850, 1000],
  ['Stone Earrings', 'earrings', 350, 450],
  ['Classic Ring', 'rings', 250, 320],
]

for (const [i, [name, category, price, oldPrice]] of samples.entries()) {
  await Product.updateOne(
    { name },
    { name, category, price, oldPrice, stock: 10, image: `/images/p${i + 1}.jpg`, hoverImage: `/images/p${i + 1}b.jpg` },
    { upsert: true },
  )
}

console.log('Sample data added')
await mongoose.disconnect()
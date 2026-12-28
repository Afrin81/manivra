import express from 'express'
import cors from 'cors'
import { connectDB } from './db.js'
import Category from './models/Category.js'
import Product from './models/Product.js'
import authRouter from './routes/auth.js'
import adminProducts from './routes/products.js'
import uploads from './routes/uploads.js'
import orders from './routes/orders.js'
import adminOrders from './routes/adminOrders.js'

const app = express()
app.use(cors())
app.use(express.json())
app.use('/api/auth', authRouter)
app.use('/api/admin/products', adminProducts)
app.use('/api/admin/uploads', uploads)
app.use('/api/orders', orders)
app.use('/api/admin/orders', adminOrders)

app.get('/', (req, res) => res.send('Manivra server is running'))

app.get('/api/categories', async (req, res) => {
  res.json(await Category.find().sort('createdAt'))
})

// /api/products  or  /api/products?category=rings
app.get('/api/products', async (req, res) => {
  const { category } = req.query
  const filter = typeof category === 'string' ? { category } : {}
  res.json(await Product.find(filter).sort('-createdAt'))
})

app.get('/api/products/:id', async (req, res) => {
  const product = /^[a-f0-9]{24}$/i.test(req.params.id) ? await Product.findById(req.params.id) : null
  if (!product) return res.status(404).json({ message: 'Product not found' })
  res.json(product)
})

app.use((error, req, res, next) => {
  console.error(error)
  res.status(500).json({ message: 'Something went wrong' })
})

try {
  await connectDB()
  app.listen(8000, () => console.log('Server on http://localhost:8000'))
} catch (error) {
  console.error('Database connection failed:', error.message)
  process.exit(1)
}
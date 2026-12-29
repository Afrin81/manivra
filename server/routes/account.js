import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { rateLimit } from 'express-rate-limit'
import User from '../models/User.js'
import Order from '../models/Order.js'

const router = Router()
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true, message: { message: 'Too many attempts. Try again later.' } })
const sign = (user) => jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })

export function readUser(req) {
  try {
    return jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET)
  } catch {
    return null
  }
}

router.post('/register', limiter, async (req, res) => {
  const name = String(req.body?.name ?? '').trim().slice(0, 80)
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const password = String(req.body?.password ?? '')
  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter your name and a valid email' })
  if (password.length < 8 || password.length > 72) return res.status(400).json({ message: 'Password needs 8 to 72 characters' })
  if (await User.exists({ email })) return res.status(409).json({ message: 'This email already has an account' })
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) })
  res.status(201).json({ token: sign(user) })
})

router.post('/login', limiter, async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const user = await User.findOne({ email })
  if (!user || !(await bcrypt.compare(String(req.body?.password ?? ''), user.passwordHash))) {
    return res.status(401).json({ message: 'Wrong email or password' })
  }
  res.json({ token: sign(user) })
})

router.get('/me', async (req, res) => {
  const session = readUser(req)
  const user = session && (await User.findById(session.id))
  if (!user) return res.status(401).json({ message: 'Please log in' })
  const orders = await Order.find({ userId: user.id }).sort('-createdAt').limit(50)
  // Customers never receive the serial number
  const safe = orders.map((order) => ({ ...order.toJSON(), orderNo: undefined }))
  res.json({ name: user.name, email: user.email, orders: safe })
})

export default router

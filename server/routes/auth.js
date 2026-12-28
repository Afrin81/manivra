import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import rateLimit from 'express-rate-limit'
import User from '../models/User.js'

const router = Router()
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { message: 'Too many attempts. Try again in 15 minutes.' },
})

export function requireAdmin(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    const user = jwt.verify(token, process.env.JWT_SECRET)
    if (user.role !== 'admin') throw new Error('Not admin')
    req.user = user
    next()
  } catch {
    res.status(401).json({ message: 'Please log in' })
  }
}

router.post('/login', limiter, async (req, res) => {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Enter email and password' })
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() })
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Wrong email or password' })
  }
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' })
  res.json({ token })
})

router.get('/me', requireAdmin, (req, res) => res.json({ role: req.user.role }))

export default router
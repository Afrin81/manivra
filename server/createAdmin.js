// Creates the admin account, or resets its password.
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { connectDB } from './db.js'
import User from './models/User.js'

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD
if (!email || !password || password.length < 10) {
  console.error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of 10+ characters in .env')
  process.exit(1)
}

await connectDB()
await User.updateOne({ email }, { email, role: 'admin', passwordHash: await bcrypt.hash(password, 12) }, { upsert: true })
console.log('Admin account is ready')
await mongoose.disconnect()
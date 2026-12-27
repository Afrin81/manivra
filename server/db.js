import mongoose from 'mongoose'
import dns from 'node:dns'

// Use public DNS servers to find the database
dns.setServers(['8.8.8.8', '1.1.1.1'])

export async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI)
  console.log('Database connected')
}
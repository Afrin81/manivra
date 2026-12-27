import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dns from 'node:dns'

// Use public DNS servers to find the database
dns.setServers(['8.8.8.8', '1.1.1.1'])

const app = express()
app.use(cors())
app.use(express.json())

app.get('/', (req, res) => res.send('Manivra server is running'))

try {
  await mongoose.connect(process.env.MONGO_URI)
  console.log('Database connected')
  app.listen(8000, () => console.log('Server on http://localhost:8000'))
} catch (error) {
  console.error('Database connection failed:', error.message)
  process.exit(1)
}
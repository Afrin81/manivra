import mongoose from 'mongoose'

export default mongoose.model('Settings', new mongoose.Schema({
  offer: String,
  inside: Number,
  outside: Number,
  slides: [{ _id: false, image: String, title: String, link: String }],
}))

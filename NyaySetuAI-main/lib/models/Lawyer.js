import mongoose from 'mongoose'
import { v4 as uuidv4 } from 'uuid'

const LawyerSchema = new mongoose.Schema({
  _id: { type: String, default: uuidv4 },
  userId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  specialization: { type: String, required: true },
  city: { type: String, required: true },
  experience: { type: Number, required: true },
  bio: { type: String, default: '' },
  isAvailable: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.models.Lawyer || mongoose.model('Lawyer', LawyerSchema)

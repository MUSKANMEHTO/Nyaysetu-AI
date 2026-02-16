import mongoose from 'mongoose'
import { v4 as uuidv4 } from 'uuid'

const CaseRequestSchema = new mongoose.Schema({
  _id: { type: String, default: uuidv4 },
  consumerId: { type: String, required: true },
  consumerName: { type: String, default: 'Anonymous' },
  lawyerId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  city: { type: String },
  phone: { type: String },
  documentUrl: { type: String },
  aiSummary: { type: String },
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.models.CaseRequest || mongoose.model('CaseRequest', CaseRequestSchema)

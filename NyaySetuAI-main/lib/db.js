import mongoose from 'mongoose'

const MONGO_URL = process.env.MONGO_URL
const DB_NAME = process.env.DB_NAME || 'nyaysetu'

let cached = global.mongoose

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null }
}

export default async function connectDB() {
  if (cached.conn) return cached.conn

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    }
    cached.promise = mongoose.connect(`${MONGO_URL}/${DB_NAME}`, opts)
  }

  try {
    cached.conn = await cached.promise
  } catch (e) {
    cached.promise = null
    throw e
  }

  return cached.conn
}

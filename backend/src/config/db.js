import mongoose from 'mongoose'
import { env } from './env.js'
export async function connectDB() {
  try { await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 }); console.log('MongoDB connected') }
  catch (e) { console.error(`\nCould not connect to MongoDB: ${e.message}\nCheck MONGODB_URI in .env and that your IP address is allowed in MongoDB Atlas.\n`); process.exit(1) }
}

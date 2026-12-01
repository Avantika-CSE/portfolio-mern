// Creates (or updates) THE admin account from ADMIN_EMAIL / ADMIN_PASSWORD in .env. Only one admin can exist.
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { env, requireEnv } from '../src/config/env.js'
import Admin from '../src/models/Admin.js'
requireEnv('MONGODB_URI', 'ADMIN_EMAIL', 'ADMIN_PASSWORD')
if (env.ADMIN_PASSWORD.length < 10) { console.error('ADMIN_PASSWORD must be at least 10 characters.'); process.exit(1) }
await mongoose.connect(env.MONGODB_URI)
const email = env.ADMIN_EMAIL.toLowerCase().trim()
await Admin.deleteMany({ email: { $ne: email } })
await Admin.findOneAndUpdate({ email }, { passwordHash: await bcrypt.hash(env.ADMIN_PASSWORD, 12) }, { upsert: true })
console.log('Admin account is ready. You can now remove ADMIN_PASSWORD from .env.')
await mongoose.disconnect()

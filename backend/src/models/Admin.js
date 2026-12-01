import { model } from './common.js'
export default model('Admin', { email: { type: String, required: true, unique: true, lowercase: true, trim: true }, passwordHash: { type: String, required: true } })

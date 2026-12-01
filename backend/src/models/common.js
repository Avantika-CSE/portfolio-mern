import mongoose from 'mongoose'
// loc() = text in 3 languages. en is the fallback; hi = Hinglish; mr = Marathi.
export const loc = (required = false, max = 5000) => Object.fromEntries(['en', 'hi', 'mr'].map((l) => [l, { type: String, trim: true, maxlength: max, default: '', ...(l === 'en' && required ? { required: [true, 'The English text is required.'] } : {}) }]))
export const url = { type: String, trim: true, maxlength: 500, default: '', validate: { validator: (v) => !v || /^https?:\/\//i.test(v), message: 'Links must start with http:// or https://' } }
const pathOk = { validator: (v) => !v || /^\/uploads\/[\w.-]+$/.test(v), message: 'Invalid file path.' }
export const img = { type: String, default: '', validate: pathOk }
export const imgs = { type: [{ type: String, validate: pathOk }], default: [] }
export const order = { type: Number, default: 0 }
export const published = { type: Boolean, default: true }
export function model(name, def) {
  if (mongoose.models[name]) return mongoose.models[name]
  const s = new mongoose.Schema(def, { timestamps: true })
  s.set('toJSON', { versionKey: false, transform: (_, r) => { r.id = String(r._id); delete r._id; return r } })
  return mongoose.model(name, s)
}

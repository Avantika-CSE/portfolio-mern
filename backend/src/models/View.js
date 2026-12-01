import mongoose from 'mongoose'
// Privacy: only counts per (day, page, device). No IP, no user agent, no cookies, no visitor id.
const s = new mongoose.Schema({ day: String, page: String, device: String, count: { type: Number, default: 0 } })
s.index({ day: 1, page: 1, device: 1 }, { unique: true })
export default mongoose.models.View || mongoose.model('View', s)

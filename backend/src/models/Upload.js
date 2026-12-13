import mongoose from 'mongoose'
// Uploaded photos, screenshots, certificates and the resume PDF are stored here (in MongoDB), so they survive redeploys on hosts with temporary disks.
const s = new mongoose.Schema({ name: { type: String, required: true, unique: true }, contentType: { type: String, required: true }, size: Number, data: { type: Buffer, required: true } }, { timestamps: true })
export default mongoose.models.Upload || mongoose.model('Upload', s)

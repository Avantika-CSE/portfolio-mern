import multer from 'multer'
import crypto from 'crypto'
import path from 'path'
import Upload from '../models/Upload.js'
import { AppError } from './http.js'
// Files are kept in MongoDB (collection "uploads") and served at /uploads/<name>, the same address the website already uses.
// To move to Cloudinary/S3 later, only this file changes.
const KINDS = {
  image: { mimes: ['image/jpeg', 'image/png', 'image/webp'], exts: ['.jpg', '.jpeg', '.png', '.webp'], max: 5 * 1024 * 1024, label: 'JPG, PNG or WebP image (max 5 MB)' },
  pdf: { mimes: ['application/pdf'], exts: ['.pdf'], max: 10 * 1024 * 1024, label: 'PDF file (max 10 MB)' },
}
export const uploader = (kind) => multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: KINDS[kind].max, files: 1 },
  fileFilter: (req, file, cb) => (KINDS[kind].mimes.includes(file.mimetype) && KINDS[kind].exts.includes(path.extname(file.originalname).toLowerCase()) ? cb(null, true) : cb(new AppError(400, `Only a ${KINDS[kind].label} is allowed.`))),
}).single('file')
const sig = (b) => (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'jpg' : b.subarray(0, 4).toString('hex') === '89504e47' ? 'png' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'webp' : b.subarray(0, 4).toString() === '%PDF' ? 'pdf' : null)
// Checks the real file content, not only the name the browser reported, then stores it.
export async function verifyUpload(file, kind) {
  if (!file) throw new AppError(400, 'No file was uploaded.')
  const t = sig(file.buffer)
  if (!t || (kind === 'pdf') !== (t === 'pdf')) throw new AppError(400, 'The file content does not match its type.')
  const name = crypto.randomUUID() + path.extname(file.originalname).toLowerCase()
  await Upload.create({ name, contentType: file.mimetype, size: file.size, data: file.buffer })
  return '/uploads/' + name
}
export const removeFiles = (urls) => Promise.all([].concat(urls || []).filter((u) => typeof u === 'string' && u.startsWith('/uploads/')).map((u) => Upload.deleteOne({ name: path.basename(u) }).catch(() => {})))
// GET /uploads/:name
export async function sendFile(req, res, next) {
  try {
    if (!/^[\w.-]+$/.test(req.params.name)) return res.status(404).json({ message: 'Not found.' })
    const f = await Upload.findOne({ name: req.params.name })
    if (!f) return res.status(404).json({ message: 'Not found.' })
    res.set({ 'Content-Type': f.contentType, 'Content-Length': f.data.length, 'Content-Disposition': 'inline', 'Cache-Control': 'public, max-age=31536000, immutable', 'Cross-Origin-Resource-Policy': 'cross-origin', 'X-Content-Type-Options': 'nosniff' })
    res.send(f.data)
  } catch (e) { next(e) }
}

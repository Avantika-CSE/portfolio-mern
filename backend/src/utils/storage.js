import multer from 'multer'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { AppError } from './http.js'
// Files live on disk in /uploads. To move to Cloudinary/S3 later, only this file changes.
export const UPLOAD_DIR = path.resolve('uploads')
fs.mkdirSync(UPLOAD_DIR, { recursive: true })
const KINDS = {
  image: { mimes: ['image/jpeg', 'image/png', 'image/webp'], exts: ['.jpg', '.jpeg', '.png', '.webp'], max: 5 * 1024 * 1024, label: 'JPG, PNG or WebP image (max 5 MB)' },
  pdf: { mimes: ['application/pdf'], exts: ['.pdf'], max: 10 * 1024 * 1024, label: 'PDF file (max 10 MB)' },
}
export const uploader = (kind) => multer({
  storage: multer.diskStorage({ destination: (r, f, cb) => cb(null, UPLOAD_DIR), filename: (r, f, cb) => cb(null, crypto.randomUUID() + path.extname(f.originalname).toLowerCase()) }),
  limits: { fileSize: KINDS[kind].max, files: 1 },
  fileFilter: (req, file, cb) => (KINDS[kind].mimes.includes(file.mimetype) && KINDS[kind].exts.includes(path.extname(file.originalname).toLowerCase()) ? cb(null, true) : cb(new AppError(400, `Only a ${KINDS[kind].label} is allowed.`))),
}).single('file')
const sig = (b) => (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'jpg' : b.subarray(0, 4).toString('hex') === '89504e47' ? 'png' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'webp' : b.subarray(0, 4).toString() === '%PDF' ? 'pdf' : null)
// Checks the real file content, not only the name the browser reported.
export async function verifyUpload(file, kind) {
  if (!file) throw new AppError(400, 'No file was uploaded.')
  const fd = fs.openSync(file.path, 'r'); const buf = Buffer.alloc(12); fs.readSync(fd, buf, 0, 12, 0); fs.closeSync(fd)
  const t = sig(buf)
  if (!t || (kind === 'pdf') !== (t === 'pdf')) { fs.unlink(file.path, () => {}); throw new AppError(400, 'The file content does not match its type.') }
  return '/uploads/' + file.filename
}
export const removeFiles = (urls) => Promise.all([].concat(urls || []).filter((u) => typeof u === 'string' && u.startsWith('/uploads/')).map((u) => fs.promises.unlink(path.join(UPLOAD_DIR, path.basename(u))).catch(() => {})))

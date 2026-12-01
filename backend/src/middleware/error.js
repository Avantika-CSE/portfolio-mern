import mongoose from 'mongoose'
import multer from 'multer'
export const notFound = (req, res) => res.status(404).json({ message: 'Not found.' })
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) return res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'The file is too large.' : 'Upload failed.' })
  if (err instanceof mongoose.Error.ValidationError) return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(' ') })
  if (err instanceof mongoose.Error.CastError) return res.status(400).json({ message: `Invalid value for ${err.path}.` })
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' })
  if (err.status) return res.status(err.status).json({ message: err.message })
  console.error(err)
  res.status(500).json({ message: 'Something went wrong on the server.' })
}

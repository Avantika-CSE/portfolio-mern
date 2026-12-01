import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import Admin from '../models/Admin.js'
import { AppError, asyncHandler } from '../utils/http.js'
export const requireAdmin = asyncHandler(async (req, res, next) => {
  const h = req.headers.authorization || ''
  if (!h.startsWith('Bearer ')) throw new AppError(401, 'Please log in.')
  let p
  try { p = jwt.verify(h.slice(7), env.JWT_SECRET) } catch { throw new AppError(401, 'Your session has expired. Please log in again.') }
  const a = await Admin.findById(p.sub).select('email')
  if (!a) throw new AppError(401, 'Please log in.')
  req.admin = a
  next()
})

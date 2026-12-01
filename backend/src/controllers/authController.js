import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import Admin from '../models/Admin.js'
import { AppError, asyncHandler } from '../utils/http.js'
const DUMMY = bcrypt.hashSync('not-a-real-password', 10)
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {}
  if (typeof email !== 'string' || typeof password !== 'string') throw new AppError(400, 'Email and password are required.')
  const a = await Admin.findOne({ email: email.toLowerCase().trim() })
  const ok = await bcrypt.compare(password, a ? a.passwordHash : DUMMY)
  if (!a || !ok) throw new AppError(401, 'Incorrect email or password.')
  res.json({ token: jwt.sign({ sub: String(a._id) }, env.JWT_SECRET, { expiresIn: '8h' }), email: a.email })
})
export const me = (req, res) => res.json({ email: req.admin.email })

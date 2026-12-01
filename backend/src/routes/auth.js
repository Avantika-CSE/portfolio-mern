import { Router } from 'express'
import { login, me } from '../controllers/authController.js'
import { requireAdmin } from '../middleware/auth.js'
import { loginLimiter } from '../middleware/limiters.js'
const r = Router()
r.post('/login', loginLimiter, login)
r.get('/me', requireAdmin, me)
export default r

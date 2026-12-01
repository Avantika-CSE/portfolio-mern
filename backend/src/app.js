import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import { env } from './config/env.js'
import { UPLOAD_DIR } from './utils/storage.js'
import { errorHandler, notFound } from './middleware/error.js'
import { apiLimiter } from './middleware/limiters.js'
import publicRoutes from './routes/public.js'
import authRoutes from './routes/auth.js'
import adminRoutes from './routes/admin.js'
const app = express()
app.set('trust proxy', 1)
// Uploaded images/PDF: readable from the website (even on another domain), never executed.
app.use('/uploads', (req, res, next) => { res.set({ 'Cross-Origin-Resource-Policy': 'cross-origin', 'X-Content-Type-Options': 'nosniff' }); next() }, express.static(UPLOAD_DIR, { index: false, dotfiles: 'deny' }))
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({ origin: env.CLIENT_ORIGIN, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] }))
app.use(express.json({ limit: '100kb' }))
app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api', apiLimiter)
app.use('/api/public', publicRoutes)   // open to visitors (read-only content, contact, ask, view counting)
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)     // admin only
app.use(notFound)
app.use(errorHandler)
export default app

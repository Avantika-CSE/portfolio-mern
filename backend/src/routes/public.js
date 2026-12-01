import { Router } from 'express'
import { ask, site } from '../controllers/publicController.js'
import { stats, track } from '../controllers/analyticsController.js'
import { submit } from '../controllers/contactController.js'
import { askLimiter, contactLimiter, viewLimiter } from '../middleware/limiters.js'
const r = Router()
r.get('/site', site)
r.get('/stats', stats)
r.post('/views', viewLimiter, track)
r.post('/contact', contactLimiter, submit)
r.post('/ask', askLimiter, ask)
export default r

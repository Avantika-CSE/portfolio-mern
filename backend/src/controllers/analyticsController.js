import View from '../models/View.js'
import { asyncHandler } from '../utils/http.js'
const PAGES = ['home', 'about', 'skills', 'projects', 'resume', 'certificates', 'achievements', 'views', 'ask', 'contact']
const day = (d = new Date()) => d.toISOString().slice(0, 10)
export const track = asyncHandler(async (req, res) => {
  const { page, device } = req.body || {}
  if (PAGES.includes(page)) await View.updateOne({ day: day(), page, device: device === 'mobile' ? 'mobile' : 'desktop' }, { $inc: { count: 1 } }, { upsert: true })
  res.status(204).end()
})
export const stats = asyncHandler(async (req, res) => {
  const rows = await View.find().lean()
  const by = {}; const pages = {}; const dev = { mobile: 0, desktop: 0 }; let total = 0
  for (const r of rows) { total += r.count; by[r.day] = (by[r.day] || 0) + r.count; pages[r.page] = (pages[r.page] || 0) + r.count; dev[r.device] += r.count }
  const days = Array.from({ length: 14 }, (_, i) => { const d = day(new Date(Date.now() - (13 - i) * 864e5)); return { d, v: by[d] || 0 } })
  res.json({ total, days, pages: Object.entries(pages).map(([key, v]) => ({ key, v })).sort((a, b) => b.v - a.v), devices: { mobile: total ? Math.round((dev.mobile / total) * 100) : 0, desktop: total ? Math.round((dev.desktop / total) * 100) : 0 } })
})
export const resetStats = asyncHandler(async (req, res) => { await View.deleteMany({}); res.json({ ok: true }) })

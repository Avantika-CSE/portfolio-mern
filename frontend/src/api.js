// The only file that talks to the backend for public pages.
export const API = import.meta.env.VITE_API_URL || '/api'
const ORIGIN = API.startsWith('http') ? API.replace(/\/api\/?$/, '') : ''
export const asset = (u) => (u && u.startsWith('/uploads/') ? ORIGIN + u : u) // makes upload links work when frontend and backend are on different domains
const json = { 'Content-Type': 'application/json' }
async function req(path, opts = {}) {
  const r = await fetch(API + path, opts)
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.message || 'Request failed')
  return d
}
const post = (path, body) => req(path, { method: 'POST', headers: json, body: JSON.stringify(body) })
export const api = {
  async site() {
    const d = await req('/public/site')
    d.profile.photo = asset(d.profile.photo)
    d.projects.forEach((p) => (p.images = p.images.map(asset)))
    d.certificates.forEach((c) => { c.image = asset(c.image); c.file = asset(c.file) })
    d.achievements.forEach((a) => (a.images = a.images.map(asset)))
    d.resume.file = asset(d.resume.file)
    return d
  },
  stats: () => req('/public/stats'),
  track: (page, device) => fetch(API + '/public/views', { method: 'POST', headers: json, body: JSON.stringify({ page, device }), keepalive: true }).catch(() => {}),
  contact: (b) => post('/public/contact', b),
  ask: (question) => post('/public/ask', { question }),
}

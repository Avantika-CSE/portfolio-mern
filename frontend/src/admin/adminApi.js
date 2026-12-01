import { API, asset } from '../api.js'
export { API, asset }
const KEY = 'admin-token'
export const token = () => sessionStorage.getItem(KEY)
export const setToken = (t) => (t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY))
export async function adm(path, { method = 'GET', body, form } = {}) {
  const h = {}
  if (token()) h.Authorization = 'Bearer ' + token()
  if (body) h['Content-Type'] = 'application/json'
  const r = await fetch(API + path, { method, headers: h, body: form || (body && JSON.stringify(body)) })
  const d = await r.json().catch(() => ({}))
  if (r.status === 401 && token()) { setToken(null); window.location.href = '/admin/login' }
  if (!r.ok) throw new Error(d.message || 'Request failed')
  return d
}
export const upload = (file, kind = 'image') => { const f = new FormData(); f.append('file', file); return adm(kind === 'resume' ? '/admin/resume' : '/admin/upload' + (kind === 'pdf' ? '?kind=pdf' : ''), { method: 'POST', form: f }) }

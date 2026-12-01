// Privacy-first: sends only {page, mobile/desktop}. No names, IP storage, cookies or ids. Do Not Track is respected.
import { api } from './api.js'
const PAGES = ['about', 'skills', 'projects', 'resume', 'certificates', 'achievements', 'views', 'ask', 'contact']
export function track(pathname) {
  if (navigator.doNotTrack === '1') return
  try { if (localStorage.getItem('owner') === '1') return } catch { /* ignore */ } // the site owner's own visits are not counted
  const seg = pathname.split('/')[1] || ''
  const page = seg === '' ? 'home' : PAGES.includes(seg) ? seg : null
  if (page) api.track(page, matchMedia('(max-width:900px)').matches ? 'mobile' : 'desktop')
}

import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { SiteProvider, useSite, useSiteStatus } from './SiteContext.jsx'
import { useI18n } from './I18n.jsx'
import { Nav } from './components.jsx'
import { track } from './analytics.js'
import Admin from './admin/Admin.jsx'
import * as P from './pages.jsx'

function Shell() {
  const site = useSite()
  const { error, reload } = useSiteStatus()
  const { t } = useI18n()
  const loc = useLocation()
  useEffect(() => { window.scrollTo(0, 0); track(loc.pathname) }, [loc.pathname])
  useEffect(() => {
    if (matchMedia('(pointer:coarse)').matches) return
    const m = (e) => { document.documentElement.style.setProperty('--mx', e.clientX + 'px'); document.documentElement.style.setProperty('--my', e.clientY + 'px') }
    window.addEventListener('mousemove', m); return () => window.removeEventListener('mousemove', m)
  }, [])
  if (error) return <div className="loading"><div style={{ textAlign: 'center' }}><p>{t('serverDown')}</p><button className="btn" onClick={reload}>{t('retry')}</button></div></div>
  if (!site) return <p className="loading">{t('loading')}</p>
  return (
    <>
      <div className="cursor-glow" /><Nav profile={site.profile} />
      <main>
        <div className="page" key={loc.pathname}>
          <Routes location={loc}>
            <Route path="/" element={<P.Home />} /><Route path="/about" element={<P.About />} /><Route path="/skills" element={<P.Skills />} />
            <Route path="/projects" element={<P.Projects />} /><Route path="/projects/:id" element={<P.ProjectDetail />} />
            <Route path="/resume" element={<P.Resume />} /><Route path="/certificates" element={<P.Certificates />} /><Route path="/achievements" element={<P.Achievements />} />
            <Route path="/views" element={<P.Views />} /><Route path="/ask" element={<P.Ask />} /><Route path="/contact" element={<P.Contact />} /><Route path="*" element={<P.Home />} />
          </Routes>
        </div>
        <footer>© {new Date().getFullYear()} {site.profile.name}</footer>
      </main>
    </>
  )
}
export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<Admin />} />
      <Route path="*" element={<SiteProvider><Shell /></SiteProvider>} />
    </Routes>
  )
}

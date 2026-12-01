import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useI18n } from './I18n.jsx'
const STAR = 'M0,-10 L2,-2 L10,0 L2,2 L0,10 L-2,2 L-10,0 L-2,-2Z'
export const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
export const Img = ({ src, alt = '', label }) => { const { t } = useI18n(); return src ? <img src={src} alt={alt} loading="lazy" /> : <span className="ph">{label || t('image')}</span> }
export const Chips = ({ items = [] }) => <div>{items.map((x) => <span className="chip" key={x}>{x}</span>)}</div>
export const PageHeader = ({ title, sub }) => (<header className="pagehead"><h1>{title}</h1>{sub && <p className="sub">{sub}</p>}</header>)
export const Empty = () => { const { t } = useI18n(); return <div className="glass empty">{t('empty')}</div> }

const KEYS = [['/', 'home'], ['/about', 'about'], ['/skills', 'skills'], ['/projects', 'projects'], ['/resume', 'resume'], ['/certificates', 'certificates'], ['/achievements', 'achievements'], ['/views', 'views'], ['/ask', 'ask'], ['/contact', 'contact']]
export function MenuButton() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const box = useRef(null)
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setOpen(false)
    const c = (e) => box.current && !box.current.contains(e.target) && setOpen(false)
    window.addEventListener('keydown', k); window.addEventListener('pointerdown', c)
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('pointerdown', c) }
  }, [])
  return (
    <div className="menuwrap" ref={box}>
      <button className="menubtn glass" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="4" cy="10" r="2" /><circle cx="10" cy="10" r="2" /><circle cx="16" cy="10" r="2" /></svg>
        <span>{t('menu')}</span>
      </button>
      {open && <nav className="menu" role="menu">{KEYS.map(([to, k]) => <NavLink key={to} to={to} end={to === '/'} role="menuitem">{t('n_' + k)}</NavLink>)}</nav>}
    </div>
  )
}

// Top bar: home button + Menu on the left, an EN sign on the right, all on one aligned row.
export function Nav({ profile }) {
  const { t } = useI18n()
  const ini = (profile.name || 'AG').split(' ').map((w) => w[0]).join('').slice(0, 2)
  return (
    <div className="topbar">
      <div className="tl"><Link className="fab glass" to="/" aria-label={t('n_home')}>{ini}</Link><MenuButton /></div>
      <span className="enbadge glass" title="English">EN</span>
    </div>
  )
}

export function Lightbox({ item, onClose }) {
  const { t, L } = useI18n()
  const imgs = item.images || (item.image ? [item.image] : [])
  const [k, setK] = useState(0)
  useEffect(() => { const h = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h) }, [onClose])
  const meta = [L(item.issuer), item.date && fmt(item.date)].filter(Boolean).join(' · ')
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={L(item.title)} onClick={onClose}>
      <div className="glass box" onClick={(e) => e.stopPropagation()}>
        <div className="shot big"><Img src={imgs[k]} alt={L(item.title)} /></div>
        {imgs.length > 1 && <div className="thumbs">{imgs.map((s, i) => <button key={i} aria-label={'Image ' + (i + 1)} aria-pressed={i === k} onClick={() => setK(i)}>{i + 1}</button>)}</div>}
        <h3>{L(item.title)}</h3>{meta && <p className="sub">{meta}</p>}{item.description && <p>{L(item.description)}</p>}
        {item.file && <a className="btn o" href={item.file} target="_blank" rel="noreferrer">{t('openPdf')}</a>} <button className="btn" autoFocus onClick={onClose}>{t('close')}</button>
      </div>
    </div>
  )
}

export function Card({ i = 0, to, onClick, image, title, meta, text, tags }) {
  const body = (<><div className="shot"><Img src={image} alt={title} /></div><h3>{title}</h3>{meta && <p className="meta">{meta}</p>}{text && <p>{text}</p>}{tags && <Chips items={tags} />}</>)
  const style = { '--i': i }
  return to ? <Link to={to} className="pj glass" style={style}>{body}</Link> : <button className="pj glass" style={style} onClick={onClick}>{body}</button>
}

export function HeroArt({ photo }) {
  const ref = useRef(null)
  const tilt = (e) => { const r = ref.current.getBoundingClientRect(); ref.current.style.setProperty('--rx', ((e.clientY - r.top) / r.height - 0.5) * -10 + 'deg'); ref.current.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 10 + 'deg') }
  const reset = () => { ref.current.style.setProperty('--rx', '0deg'); ref.current.style.setProperty('--ry', '0deg') }
  return (
    <div className="art" ref={ref} onMouseMove={tilt} onMouseLeave={reset}>
      <svg viewBox="0 0 600 700" role="img" aria-label="Photo frame with glowing orbit rings and floating gems">
        <defs>
          <clipPath id="arch"><path d="M150 640 V300 A150 150 0 0 1 450 300 V640Z" /></clipPath>
          <linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6D3FD8" stopOpacity=".55" /><stop offset="1" stopColor="#1A0F3D" stopOpacity=".85" /></linearGradient>
          <linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#DDD6FE" /><stop offset="1" stopColor="#5B21B6" /></linearGradient>
          <filter id="gl"><feGaussianBlur stdDeviation="5" /></filter>
        </defs>
        <path d="M150 640 V300 A150 150 0 0 1 450 300 V640Z" fill="url(#fr)" stroke="#A78BFA" strokeWidth="1.5" />
        {photo ? <image href={photo} x="150" y="150" width="300" height="490" preserveAspectRatio="xMidYMid slice" clipPath="url(#arch)" />
          : <g fill="#E9E3FF" opacity=".22"><circle cx="300" cy="330" r="62" /><path d="M168 640 Q180 470 300 448 Q420 470 432 640Z" /></g>}
        <g fill="none" transform="rotate(-18 300 470)">
          <ellipse className="pulse" cx="300" cy="470" rx="275" ry="82" stroke="#8B5CF6" strokeWidth="6" filter="url(#gl)" />
          <ellipse cx="300" cy="470" rx="275" ry="82" stroke="#E9D5FF" strokeWidth="2.5" />
          <ellipse className="dash" cx="300" cy="470" rx="236" ry="58" stroke="#A78BFA" strokeWidth="2" />
        </g>
        <g stroke="#EDE9FE" strokeWidth="1.2" strokeLinejoin="round">
          <polygon className="gem" points="500,515 548,542 536,602 488,612 462,570" fill="url(#gm)" />
          <polygon className="gem d2" points="90,170 124,188 116,228 80,234 62,204" fill="url(#gm)" />
          <polygon className="gem d3" points="470,90 492,102 486,128 464,132 452,112" fill="url(#gm)" />
        </g>
        <g fill="#E9D5FF"><g transform="translate(430 70)"><path className="tw" d={STAR} /></g><g transform="translate(70 330)"><path className="tw d2" d={STAR} /></g><g transform="translate(540 330)"><path className="tw d3" d={STAR} /></g></g>
        <g transform="translate(255 40)"><path className="tw" d={STAR} fill="#F5C451" /></g>
      </svg>
    </div>
  )
}

export function Orbit({ names }) {
  const inner = names.slice(0, 3), outer = names.slice(3, 10)
  const ring = (list, cls, r) => (<div className={'ring ' + cls}>{list.map((s, i) => <div key={s} className="node" style={{ '--a': (360 / list.length) * i + 'deg', '--r': r }}><span>{s}</span></div>)}</div>)
  return (<div className="orbit"><i className="path p1" /><i className="path p2" /><div className="core">CSE</div>{ring(inner, 'in', 0.23)}{ring(outer, 'out', 0.4)}</div>)
}

export function useInView() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen]
}

export function CountUp({ value, seen = true }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!seen) return
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { setN(value); return }
    let raf, start
    const step = (ts) => { start ??= ts; const p = Math.min((ts - start) / 900, 1); setN(Math.round(value * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, seen])
  return <>{n}</>
}

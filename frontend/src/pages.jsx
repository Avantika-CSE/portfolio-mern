import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSite } from './SiteContext.jsx'
import { useI18n } from './I18n.jsx'
import { Card, Chips, CountUp, Empty, HeroArt, Img, Lightbox, Orbit, PageHeader, fmt, useInView } from './components.jsx'
import { api } from './api.js'

export function Home() {
  const { profile, skills, projects, certificates, achievements } = useSite()
  const { t, L } = useI18n()
  const [first, ...rest] = profile.name.split(' ')
  const tiles = [['about', 'about', {}], ['skills', 'skills', { n: skills.length }], ['resume', 'resume', {}], ['certificates', 'certificates', { n: certificates.length }], ['achievements', 'achievements', { n: achievements.length }], ['views', 'views', {}], ['ask', 'ask', {}], ['contact', 'contact', {}]]
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          {L(profile.status) && <div className="toprow"><span className="status"><i />{L(profile.status)}</span></div>}
          <p className="hello">{t('hello')}</p>
          <h1>{first}<br /><span className="gt">{rest.join(' ')}</span></h1>
          <p className="role">{L(profile.role)}</p><p className="tag">{L(profile.tagline)}</p>
          <div className="cta"><Link className="btn" to="/projects">{t('explore')}</Link><Link className="btn o" to="/resume">{t('viewResume')}</Link></div>
        </div>
        <HeroArt photo={profile.photo} />
        <dl className="stats glass">
          <div><dt>{t('stProjects')}</dt><dd><CountUp value={projects.length} /></dd></div><div><dt>{t('stSkills')}</dt><dd><CountUp value={skills.length} /></dd></div><div><dt>{t('stCerts')}</dt><dd><CountUp value={certificates.length} /></dd></div>
          <div className="now"><dt>{t('learningNow')}</dt><dd>{L(profile.learning)}</dd></div>
        </dl>
      </section>
      <section>
        <div className="row"><h2>{t('featured')}</h2><Link className="btn o" to="/projects">{t('allProjects')}</Link></div>
        <div className="grid">{projects.slice(0, 3).map((p, i) => <Card key={p.id} i={i} to={'/projects/' + p.id} image={p.images[0]} title={L(p.title)} text={L(p.summary)} tags={p.technologies} />)}</div>
      </section>
      <section><h2>{t('exploreHead')}</h2><div className="grid tiles">{tiles.map(([to, k, v], i) => <Link key={to} to={'/' + to} className="tile glass" style={{ '--i': i }}><b>{t('n_' + k)}</b><span>{t('tile_' + k, v)}</span></Link>)}</div></section>
    </>
  )
}

export function About() {
  const { profile } = useSite()
  const { t, L } = useI18n()
  return (
    <section>
      <PageHeader title={t('n_about')} sub={L(profile.role)} />
      <div className="split">
        <div className="arch"><Img src={profile.photo} alt={profile.name} /></div>
        <div>
          {L(profile.about).split(/\n\s*\n/).filter(Boolean).map((x, i) => <p className="lead" key={i}>{x}</p>)}
          <h2>{t('learningNow')}</h2><p className="lead">{L(profile.learning)}</p>
          <h2>{t('education')}</h2>
          {profile.education.map((e) => <div className="glass edu" key={e.id}><b>{L(e.title)}</b><span>{L(e.place)} · {L(e.year)}</span></div>)}
        </div>
      </div>
    </section>
  )
}

export function Skills() {
  const { skills } = useSite()
  const { t, L } = useI18n()
  const groups = skills.reduce((g, s) => ((g[L(s.category)] ||= []).push(L(s.name)), g), {})
  return (
    <section>
      <PageHeader title={t('n_skills')} sub={t('skills_sub')} />
      {skills.length ? <><Orbit names={skills.map((s) => L(s.name))} />
        <div className="grid groups">{Object.entries(groups).map(([c, n], i) => <div className="glass edu" key={c} style={{ '--i': i }}><b>{c}</b><Chips items={n} /></div>)}</div></> : <Empty />}
    </section>
  )
}

export function Projects() {
  const { projects } = useSite()
  const { t, L } = useI18n()
  const [tag, setTag] = useState('all')
  const tags = ['all', ...new Set(projects.flatMap((p) => p.technologies))]
  const list = projects.filter((p) => tag === 'all' || p.technologies.includes(tag))
  return (
    <section>
      <PageHeader title={t('n_projects')} sub={t('projects_sub')} />
      <div className="filters">{tags.map((x) => <button key={x} aria-pressed={x === tag} onClick={() => setTag(x)}>{x === 'all' ? t('all') : x}</button>)}</div>
      {list.length ? <div className="grid">{list.map((p, i) => <Card key={p.id} i={i} to={'/projects/' + p.id} image={p.images[0]} title={L(p.title)} text={L(p.summary)} tags={p.technologies} />)}</div> : <Empty />}
    </section>
  )
}

export function ProjectDetail() {
  const { id } = useParams()
  const { projects } = useSite()
  const { t, L } = useI18n()
  const [open, setOpen] = useState(null)
  const p = projects.find((x) => x.id === id)
  if (!p) return <section><Link className="back" to="/projects">{t('back')}</Link><Empty /></section>
  const imgs = p.images.length ? p.images : ['']
  return (
    <section>
      <Link className="back" to="/projects">{t('back')}</Link>
      <PageHeader title={L(p.title)} sub={L(p.summary)} />
      <p className="lead">{L(p.description)}</p><Chips items={p.technologies} />
      <div className="cta"><a className="btn" href={p.live}>{t('live')}</a><a className="btn o" href={p.github}>{t('source')}</a></div>
      <h2 className="gap">{t('screenshots')}</h2>
      <div className="gallery">{(p.images.length ? p.images : [null, null, null]).map((s, i) => <button key={i} className="shot" onClick={() => setOpen({ title: p.title, images: imgs, description: p.summary })}><Img src={s} alt={L(p.title)} /></button>)}</div>
      {open && <Lightbox item={open} onClose={() => setOpen(null)} />}
    </section>
  )
}

export function Resume() {
  const { resume } = useSite()
  const { t } = useI18n()
  return (
    <section>
      <PageHeader title={t('n_resume')} sub={t('resume_sub')} />
      {resume.file && <div className="cta"><a className="btn" href={resume.file} download>{t('download')}</a><a className="btn o" href={resume.file} target="_blank" rel="noreferrer">{t('newTab')}</a></div>}
      {resume.file ? <iframe className="pdf" src={resume.file} title={t('n_resume')} /> : <Empty />}
    </section>
  )
}

function Gallery({ title, sub, items, pick }) {
  const { L } = useI18n()
  const [open, setOpen] = useState(null)
  return (
    <section>
      <PageHeader title={title} sub={sub} />
      {items.length ? <div className="grid">{items.map((x, i) => { const c = pick(x); return <Card key={x.id} i={i} onClick={() => setOpen(x)} image={c.image} title={L(x.title)} meta={c.meta} text={L(x.description)} /> })}</div> : <Empty />}
      {open && <Lightbox item={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
export function Certificates() {
  const { certificates } = useSite()
  const { t, L } = useI18n()
  return <Gallery title={t('n_certificates')} sub={t('certs_sub')} items={certificates} pick={(c) => ({ image: c.image, meta: L(c.issuer) + ' · ' + fmt(c.date) })} />
}
export function Achievements() {
  const { achievements } = useSite()
  const { t } = useI18n()
  return <Gallery title={t('n_achievements')} sub={t('ach_sub')} items={achievements} pick={(a) => ({ image: a.images[0], meta: fmt(a.date) })} />
}

export function Views() {
  const { t } = useI18n()
  const [a, setA] = useState(null), [err, setErr] = useState(false)
  const [ref, seen] = useInView()
  useEffect(() => { api.stats().then(setA).catch(() => setErr(true)) }, [])
  if (err || !a) return <section><PageHeader title={t('n_views')} /><div className="glass empty">{err ? t('serverDown') : t('loading')}</div></section>
  const max = Math.max(1, ...a.days.map((d) => d.v)), pmax = Math.max(1, ...a.pages.map((p) => p.v))
  return (
    <section ref={ref} className={seen ? 'seen' : ''}>
      <PageHeader title={t('n_views')} sub={t('views_sub')} />
      {a.total === 0 && <p className="note">{t('sampleNote')}</p>}
      <div className="grid kpis">
        <div className="glass kpi"><b><CountUp value={a.total} seen={seen} /></b><span>{t('vTotal')}</span></div>
        <div className="glass kpi"><b><CountUp value={a.days.reduce((s, d) => s + d.v, 0)} seen={seen} /></b><span>{t('last14')}</span></div>
        <div className="glass kpi"><b><CountUp value={a.days[a.days.length - 1].v} seen={seen} /></b><span>{t('session')}</span></div>
      </div>
      <div className="glass chart">
        <svg viewBox="0 0 560 170" role="img" aria-label={t('last14')}>
          <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D4C6FF" /><stop offset="1" stopColor="#7C5CFF" /></linearGradient></defs>
          {a.days.map((d, i) => { const h = Math.max(2, (d.v / max) * 120); return <g key={d.d}><title>{d.d}: {d.v}</title><rect className={'bar' + (seen ? ' in' : '')} style={{ transitionDelay: i * 45 + 'ms' }} x={i * 40 + 6} y={140 - h} width="28" height={h} rx="6" fill="url(#bg)" /><text x={i * 40 + 20} y="160" textAnchor="middle">{d.d.slice(8)}</text></g> })}
        </svg>
      </div>
      <div className="split2">
        <div className="glass edu"><b>{t('topPages')}</b>{a.pages.map((p) => <div className="hbar" key={p.key}><span>{t('n_' + p.key)}</span><i style={{ width: (p.v / pmax) * 100 + '%' }} /><em>{p.v}</em></div>)}</div>
        <div className="glass edu"><b>{t('devices')}</b>
          <div className="hbar"><span>{t('mobile')}</span><i style={{ width: a.devices.mobile + '%' }} /><em>{a.devices.mobile}%</em></div>
          <div className="hbar"><span>{t('desktop')}</span><i style={{ width: a.devices.desktop + '%' }} /><em>{a.devices.desktop}%</em></div></div>
      </div>
      <p className="priv">{t('privacy')}</p>
    </section>
  )
}

// Turns the server's structured answer into a sentence in the visitor's language.
function compose(r, t, L) {
  const j = (a, f) => a.map(f).join(', ')
  const lk = (a) => a.map((p) => ({ to: '/projects/' + p.id, label: L(p.title) }))
  const list = (a, key, f, links) => (a && a.length ? { text: t(key, { x: j(a, f) }), links } : { text: t('a_none') })
  switch (r.intent) {
    case 'has': return { text: t('a_has', { s: r.hit, x: j(r.projects, (p) => L(p.title)) }), links: lk(r.projects) }
    case 'hasOnly': return { text: t('a_hasOnly', { s: r.hit }) }
    case 'no': return { text: t('a_no', { s: r.hit }) }
    case 'edu': return list(r.items, 'a_edu', (e) => `${L(e.title)}, ${L(e.place)} (${L(e.year)})`, [{ to: '/about', label: t('n_about') }])
    case 'learn': return L(r.value) ? { text: t('a_learn', { x: L(r.value) }) } : { text: t('a_none') }
    case 'cert': return list(r.items, 'a_certs', (c) => L(c.title), [{ to: '/certificates', label: t('n_certificates') }])
    case 'ach': return list(r.items, 'a_ach', (c) => L(c.title), [{ to: '/achievements', label: t('n_achievements') }])
    case 'proj': return list(r.items, 'a_projects', (p) => L(p.title), lk(r.items))
    case 'skill': return list(r.items, 'a_skills', (s) => s, [{ to: '/skills', label: t('n_skills') }])
    case 'contact': return r.value ? { text: t('a_contact', { x: r.value }), links: [{ to: '/contact', label: t('n_contact') }] } : { text: t('a_none') }
    default: return { text: t('a_fallback') }
  }
}

export function Ask() {
  const i18n = useI18n()
  const { t, L } = i18n
  const [msgs, setMsgs] = useState([{ who: 'bot', hello: true }])
  const [q, setQ] = useState(''), [busy, setBusy] = useState(false)
  const end = useRef(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [msgs])
  const ask = async (text) => {
    if (!text.trim() || busy) return
    setMsgs((m) => [...m, { who: 'me', text }]); setQ(''); setBusy(true)
    try { const r = await api.ask(text); setMsgs((m) => [...m, { who: 'bot', ...compose(r, t, L) }]) } catch { setMsgs((m) => [...m, { who: 'bot', text: t('askFail') }]) }
    setBusy(false)
  }
  return (
    <section>
      <PageHeader title={t('n_ask')} sub={t('ask_sub')} />
      <div className="glass chat">
        <div className="msgs" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={'msg ' + m.who}>{m.hello ? t('ask_hello') : m.text}
              {m.links && <div className="mlinks">{m.links.slice(0, 4).map((l) => <Link key={l.to} className="chip" to={l.to}>{l.label}</Link>)}</div>}</div>
          ))}
          <div ref={end} />
        </div>
        <div className="sugg">{['q_edu', 'q_skills', 'q_projects', 'q_certs', 'q_ach', 'q_learn'].map((k) => <button key={k} onClick={() => ask(t(k))}>{t(k)}</button>)}</div>
        <form onSubmit={(e) => { e.preventDefault(); ask(q) }}><input value={q} maxLength={300} onChange={(e) => setQ(e.target.value)} placeholder={t('ask_ph')} aria-label={t('ask_ph')} /><button className="btn" disabled={busy}>{t('ask_send')}</button></form>
      </div>
    </section>
  )
}

const blank = { name: '', email: '', subject: '', message: '', website: '' }
export function Contact() {
  const { profile, socials } = useSite()
  const { t } = useI18n()
  const [f, setF] = useState(blank), [st, setSt] = useState({ s: 'idle', m: '' })
  const opened = useRef(Date.now())
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const send = async (e) => {
    e.preventDefault(); setSt({ s: 'busy', m: t('sending') })
    try { await api.contact({ ...f, t: opened.current }); setSt({ s: 'ok', m: t('sent') }); setF(blank); opened.current = Date.now() } catch (x) { setSt({ s: 'err', m: x.message || t('sendFail') }) }
  }
  return (
    <section>
      <PageHeader title={t('n_contact')} sub={t('contact_sub')} />
      <div className="glass contact">
        <div>
          {profile.email && <p className="lead">{profile.email}</p>}
          {socials.length > 0 && <><p className="sub">{t('followMe')}</p>{socials.map((s) => <a key={s.id} className="chip" href={s.url} target="_blank" rel="noreferrer noopener">{s.platform}</a>)}</>}
        </div>
        <form onSubmit={send}>
          <label>{t('name')}<input required minLength={2} maxLength={80} value={f.name} onChange={set('name')} /></label>
          <label>{t('email')}<input type="email" required maxLength={120} value={f.email} onChange={set('email')} /></label>
          <label>{t('subject')}<input required minLength={3} maxLength={150} value={f.subject} onChange={set('subject')} /></label>
          <label>{t('message')}<textarea rows="4" required minLength={10} maxLength={3000} value={f.message} onChange={set('message')} /></label>
          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set('website')} />
          <button className="btn" disabled={st.s === 'busy'}>{t('send')}</button>
          {st.m && <p className={st.s === 'ok' ? 'ok' : st.s === 'err' ? 'err' : 'sub'} role="status">{st.m}</p>}
        </form>
      </div>
    </section>
  )
}

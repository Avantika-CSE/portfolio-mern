import { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { adm, asset, setToken, token, upload } from './adminApi.js'
import { Form } from './Form.jsx'
import { CFG, PROFILE } from './config.js'
import './admin.css'

function Note({ m }) { return m?.t ? <p className={m.ok ? 'ok' : 'err'} role="status">{m.t}</p> : null }

function Login() {
  const nav = useNavigate()
  const [f, setF] = useState({ email: '', password: '' }), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try { const d = await adm('/auth/login', { method: 'POST', body: f }); setToken(d.token); try { localStorage.setItem('owner', '1') } catch { /* ignore */ } nav('/admin') } catch (x) { setErr(x.message) }
    setBusy(false)
  }
  return (
    <div className="adm-login">
      <form className="glass adm-card" onSubmit={go}>
        <h1 className="serif">Admin login</h1>
        <label>Email<input type="email" required autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label>Password<input type="password" required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
        <Link to="/" className="back">Back to website</Link>
      </form>
    </div>
  )
}

function Collection({ name }) {
  const c = CFG[name]
  const [items, setItems] = useState(null), [edit, setEdit] = useState(null), [msg, setMsg] = useState({ t: '' }), [busy, setBusy] = useState(false), [q, setQ] = useState('')
  const load = () => adm('/admin/' + name).then(setItems).catch((e) => setMsg({ t: e.message }))
  useEffect(() => { setEdit(null); setItems(null); setQ(''); load() }, [name]) // eslint-disable-line
  const save = async (e) => {
    e.preventDefault(); setBusy(true)
    try { await adm('/admin/' + name + (edit.id ? '/' + edit.id : ''), { method: edit.id ? 'PUT' : 'POST', body: edit }); setMsg({ t: 'Saved.', ok: true }); setEdit(null); load() } catch (x) { setMsg({ t: x.message }) }
    setBusy(false)
  }
  const del = async (it) => { if (!window.confirm('Delete this permanently?')) return; try { await adm(`/admin/${name}/${it.id}`, { method: 'DELETE' }); setMsg({ t: 'Deleted.', ok: true }); load() } catch (x) { setMsg({ t: x.message }) } }
  const toggle = async (it) => { try { await adm(`/admin/${name}/${it.id}`, { method: 'PUT', body: { published: it.published === false } }); load() } catch (x) { setMsg({ t: x.message }) } }
  if (edit) return (
    <form className="adm-form" onSubmit={save}>
      <h2>{edit.id ? 'Edit' : 'Add'} {c.one}</h2>
      <Form fields={c.fields} value={edit} onChange={setEdit} />
      <Note m={msg} />
      <div className="adm-actions"><button className="btn" disabled={busy}>{busy ? 'Saving...' : 'Save'}</button><button type="button" className="btn o" onClick={() => setEdit(null)} disabled={busy}>Cancel</button></div>
    </form>
  )
  const shown = items ? items.filter((it) => !q || String(c.label(it) || '').toLowerCase().includes(q.toLowerCase())) : []
  return (
    <div>
      <div className="adm-row"><h2>{c.title}{items ? ` (${items.length})` : ''}</h2><button className="btn" onClick={() => { setMsg({ t: '' }); setEdit(c.blank()) }}>Add {c.one}</button></div>
      <Note m={msg} />
      {items && items.length > 5 && <input className="adm-search" type="search" placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />}
      {!items ? <p>Loading...</p> : !items.length ? <p className="glass empty">Nothing here yet. Click "Add {c.one}" to start. You can add as many as you like.</p> : !shown.length ? <p className="glass empty">No match.</p> : (
        <ul className="adm-list">{shown.map((it) => (
          <li key={it.id} className="glass">
            <div className="adm-th">{(it.images?.[0] || it.image) && <img src={asset(it.images?.[0] || it.image)} alt="" />}</div>
            <div><b>{c.label(it) || '(untitled)'}</b>{it.published === false && <small> · Hidden</small>}</div>
            <div className="adm-actions">
              <button className="btn o" onClick={() => { setMsg({ t: '' }); setEdit(JSON.parse(JSON.stringify(it))) }}>Edit</button>
              <button className="btn o" onClick={() => toggle(it)}>{it.published === false ? 'Show' : 'Hide'}</button>
              <button className="btn o" onClick={() => del(it)}>Delete</button>
            </div>
          </li>
        ))}</ul>
      )}
    </div>
  )
}

function ProfilePanel() {
  const [p, setP] = useState(null), [msg, setMsg] = useState({ t: '' }), [busy, setBusy] = useState(false)
  useEffect(() => { adm('/admin/profile').then(setP).catch((e) => setMsg({ t: e.message })) }, [])
  const save = async (e) => { e.preventDefault(); setBusy(true); try { const d = await adm('/admin/profile', { method: 'PUT', body: p }); setP(d); setMsg({ t: 'Saved.', ok: true }) } catch (x) { setMsg({ t: x.message }) } setBusy(false) }
  if (!p) return <p>{msg.t || 'Loading...'}</p>
  return (
    <form className="adm-form" onSubmit={save}>
      <h2>Profile</h2>
      <Form fields={PROFILE} value={p} onChange={setP} /><Note m={msg} />
      <div className="adm-actions"><button className="btn" disabled={busy}>{busy ? 'Saving...' : 'Save profile'}</button></div>
    </form>
  )
}

function ResumePanel() {
  const [r, setR] = useState(null), [msg, setMsg] = useState({ t: '' }), [busy, setBusy] = useState(false)
  useEffect(() => { adm('/admin/resume').then(setR).catch((e) => setMsg({ t: e.message })) }, [])
  const pick = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return
    if (f.type !== 'application/pdf') return setMsg({ t: 'Only a PDF file is allowed.' })
    if (f.size > 10 * 1024 * 1024) return setMsg({ t: 'The PDF must be smaller than 10 MB.' })
    setBusy(true); try { setR(await upload(f, 'resume')); setMsg({ t: 'Resume uploaded.', ok: true }) } catch (x) { setMsg({ t: x.message }) } setBusy(false)
  }
  const del = async () => { if (window.confirm('Remove the resume?')) setR(await adm('/admin/resume', { method: 'DELETE' })) }
  return (
    <div className="adm-form"><h2>Resume (PDF)</h2><Note m={msg} />
      {r?.file ? <><p>Current resume is live on the website.</p><iframe className="pdf" title="Resume preview" src={asset(r.file)} /></> : <p className="glass empty">No resume uploaded yet.</p>}
      <div className="adm-actions"><label className="btn">{busy ? 'Uploading...' : r?.file ? 'Replace PDF' : 'Upload PDF'}<input hidden type="file" accept="application/pdf" onChange={pick} disabled={busy} /></label>{r?.file && <button className="btn o" onClick={del}>Remove</button>}</div>
    </div>
  )
}

function MessagesPanel() {
  const [m, setM] = useState(null), [err, setErr] = useState('')
  const load = () => adm('/admin/messages').then(setM).catch((e) => setErr(e.message))
  useEffect(() => { load() }, [])
  const act = async (path, method) => { try { await adm(path, { method }); load() } catch (x) { setErr(x.message) } }
  if (!m) return <p>{err || 'Loading...'}</p>
  return (
    <div><h2>Messages</h2>{err && <p className="err">{err}</p>}
      {!m.length ? <p className="glass empty">No messages yet.</p> : m.map((x) => (
        <article key={x.id} className={'glass adm-msg' + (x.read ? '' : ' unread')}>
          <b>{x.subject}</b><small>{x.name} · <a href={'mailto:' + x.email}>{x.email}</a> · {new Date(x.createdAt).toLocaleString()}</small>
          <p>{x.message}</p>{!x.emailed && <small className="err">Email notification not sent: {x.emailError || 'unknown'}</small>}
          <div className="adm-actions">{!x.read && <button className="btn o" onClick={() => act(`/admin/messages/${x.id}/read`, 'PATCH')}>Mark read</button>}<button className="btn o" onClick={() => window.confirm('Delete this message?') && act('/admin/messages/' + x.id, 'DELETE')}>Delete</button></div>
        </article>
      ))}
    </div>
  )
}

function Dashboard() {
  const [s, setS] = useState(null), [m, setM] = useState([]), [msg, setMsg] = useState({ t: '' })
  const load = () => { api.stats().then(setS).catch(() => {}); adm('/admin/messages').then(setM).catch(() => {}) }
  useEffect(() => { load() }, [])
  const reset = async () => {
    if (!window.confirm('Delete ALL view counts? Do this once before you share the website, to remove your own test visits. This cannot be undone.')) return
    try { await adm('/admin/stats', { method: 'DELETE' }); setMsg({ t: 'View statistics were reset.', ok: true }); load() } catch (x) { setMsg({ t: x.message }) }
  }
  const card = (n, l) => <div className="glass kpi"><b>{n}</b><span>{l}</span></div>
  return (
    <div><h2>Dashboard</h2>
      <div className="grid kpis">{card(s?.total ?? '-', 'Total views')}{card(s ? s.days.reduce((a, d) => a + d.v, 0) : '-', 'Views, last 14 days')}{card(m.filter((x) => !x.read).length, 'Unread messages')}{card(m.length, 'All messages')}</div>
      <section className="glass adm-box">
        <h3>View statistics</h3>
        <p>Only real visits are counted: one count each time someone opens a page. Your own visits from this browser are not counted after you have logged in here once. Visits you made while building the site can be cleared with the button below.</p>
        <div className="adm-actions"><button className="btn o" onClick={reset}>Reset view statistics</button></div>
        <Note m={msg} />
      </section>
      <p className="sub">Use the menu on the left to manage your content. Changes appear on the website immediately.</p>
    </div>
  )
}

const TABS = [['dashboard', 'Dashboard'], ['profile', 'Profile'], ['education', 'Education'], ['skills', 'Skills'], ['projects', 'Projects'], ['certificates', 'Certificates'], ['achievements', 'Achievements'], ['socials', 'Social links'], ['resume', 'Resume'], ['messages', 'Messages']]
function Panel() {
  const nav = useNavigate()
  const [tab, setTab] = useState('dashboard'), [ok, setOk] = useState(false)
  useEffect(() => { adm('/auth/me').then(() => setOk(true)).catch(() => { setToken(null); nav('/admin/login') }) }, []) // eslint-disable-line
  if (!token()) return <Navigate to="/admin/login" replace />
  if (!ok) return <p className="loading">Checking login...</p>
  const body = tab === 'dashboard' ? <Dashboard /> : tab === 'profile' ? <ProfilePanel /> : tab === 'resume' ? <ResumePanel /> : tab === 'messages' ? <MessagesPanel /> : <Collection name={tab} key={tab} />
  return (
    <div className="adm">
      <aside className="glass adm-side"><div className="serif adm-logo">Admin</div>
        {TABS.map(([k, n]) => <button key={k} aria-current={tab === k} onClick={() => setTab(k)}>{n}</button>)}
        <Link to="/" className="back">View website</Link><button onClick={() => { setToken(null); nav('/admin/login') }}>Log out</button>
      </aside>
      <main className="adm-main">{body}</main>
    </div>
  )
}
export default function Admin() { return <Routes><Route path="login" element={<Login />} /><Route path="*" element={<Panel />} /></Routes> }

import { useState } from 'react'
import { asset, upload } from './adminApi.js'
const OK = ['image/jpeg', 'image/png', 'image/webp']

function ImageField({ value, multi, onChange }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const list = multi ? value || [] : value ? [value] : []
  const pick = async (e) => {
    const files = [...e.target.files]; e.target.value = ''; setErr(''); setBusy(true)
    try {
      const urls = []
      for (const f of files) {
        if (!OK.includes(f.type)) throw new Error('Only JPG, PNG or WebP images are allowed.')
        if (f.size > 5 * 1024 * 1024) throw new Error('Each image must be smaller than 5 MB.')
        urls.push((await upload(f)).url)
      }
      onChange(multi ? [...list, ...urls] : urls[0] || '')
    } catch (x) { setErr(x.message) }
    setBusy(false)
  }
  return (
    <div>
      <div className="adm-thumbs">{list.map((u) => <div className="th" key={u}><img src={asset(u)} alt="Preview" /><button type="button" onClick={() => onChange(multi ? list.filter((x) => x !== u) : '')}>Remove</button></div>)}</div>
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple={multi} onChange={pick} disabled={busy} />
      {busy && <small>Uploading...</small>}{err && <small className="err" role="alert">{err}</small>}
    </div>
  )
}

function FileField({ value, onChange }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const pick = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; setErr('')
    if (f.type !== 'application/pdf') return setErr('Only a PDF file is allowed.')
    if (f.size > 10 * 1024 * 1024) return setErr('The PDF must be smaller than 10 MB.')
    setBusy(true)
    try { onChange((await upload(f, 'pdf')).url) } catch (x) { setErr(x.message) }
    setBusy(false)
  }
  return (
    <div>
      {value && <p className="adm-file"><a href={asset(value)} target="_blank" rel="noreferrer">PDF attached (open)</a> <button type="button" onClick={() => onChange('')}>Remove</button></p>}
      <input type="file" accept="application/pdf" onChange={pick} disabled={busy} />
      {busy && <small>Uploading...</small>}{err && <small className="err" role="alert">{err}</small>}
    </div>
  )
}

function TagInput({ value, onChange, label }) {
  const [text, setText] = useState((value || []).join(', '))
  return <label><span>{label}</span><input value={text} onChange={(e) => setText(e.target.value)} onBlur={() => onChange(text.split(',').map((s) => s.trim()).filter(Boolean))} /></label>
}

export function Form({ fields, value, onChange }) {
  const set = (k, v) => onChange({ ...value, [k]: v })
  return fields.map(([k, type, label, req]) => {
    const v = value[k], lab = label + (req ? ' *' : '')
    if (type === 'loc') return <div key={k} className="adm-field"><label><span>{lab}</span><input value={v?.en || ''} onChange={(e) => set(k, { ...v, en: e.target.value })} /></label></div>
    if (type === 'locArea') return <div key={k} className="adm-field"><label><span>{lab}</span><textarea rows="5" value={v?.en || ''} onChange={(e) => set(k, { ...v, en: e.target.value })} /></label></div>
    if (type === 'bool') return <label key={k} className="chk"><input type="checkbox" checked={!!v} onChange={(e) => set(k, e.target.checked)} /> {label}</label>
    if (type === 'tags') return <TagInput key={k} label={lab} value={v} onChange={(x) => set(k, x)} />
    if (type === 'image' || type === 'images') return <div key={k} className="adm-field"><span>{lab}</span><ImageField value={v} multi={type === 'images'} onChange={(x) => set(k, x)} /></div>
    if (type === 'file') return <div key={k} className="adm-field"><span>{lab}</span><FileField value={v} onChange={(x) => set(k, x)} /></div>
    if (type === 'date') return <label key={k}><span>{lab}</span><input type="date" value={v ? String(v).slice(0, 10) : ''} onChange={(e) => set(k, e.target.value)} /></label>
    if (type === 'number') return <label key={k}><span>{lab}</span><input type="number" value={v ?? 0} onChange={(e) => set(k, Number(e.target.value))} /></label>
    return <label key={k}><span>{lab}</span><input type={type === 'url' ? 'url' : 'text'} value={v || ''} onChange={(e) => set(k, e.target.value)} /></label>
  })
}

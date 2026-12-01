// Offline test of the translation logic. Uses a fake "Claude API" on your own computer. Needs no key, no internet, no database.
// Run:  npm run test:translate
import http from 'http'
let calls = 0, mode = 'ok'
const server = http.createServer((req, res) => {
  let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => {
    calls++
    if (mode === 'fail') { res.writeHead(500); return res.end('{}') }
    const input = JSON.parse(JSON.parse(b).messages[0].content)
    const out = Object.fromEntries(Object.entries(input).map(([k, v]) => [k, { hi: 'HI:' + v, mr: 'MR:' + v }]))
    res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ content: [{ type: 'text', text: '```json\n' + JSON.stringify(out) + '\n```' }] }))
  })
})
await new Promise((r) => server.listen(0, r))
process.env.ANTHROPIC_BASE_URL = 'http://localhost:' + server.address().port
process.env.ANTHROPIC_API_KEY = 'test-key'
const { translateDoc } = await import('../src/utils/translate.js')

const FIELDS = ['title', 'summary']
class Doc {
  constructor(d) { this.d = structuredClone(d) }
  get schema() { return Doc.schema } // real Mongoose documents have .schema too
  get(p) { return p.split('.').reduce((o, k) => (o == null ? o : o[k]), this.d) }
  set(p, v) { const ks = p.split('.'); let o = this.d; ks.slice(0, -1).forEach((k) => (o = o[k] ??= {})); o[ks.at(-1)] = v }
}
Doc.schema = { paths: Object.fromEntries(FIELDS.flatMap((f) => ['en', 'hi', 'mr'].map((l) => [`${f}.${l}`, {}]))), path: (p) => ({ options: p === 'title.hi' ? { maxlength: 12 } : {} }) }
const mk = (o) => { const d = new Doc({ title: { en: '', hi: '', mr: '' }, summary: { en: '', hi: '', mr: '' }, tr: { status: 'none', meta: {} }, ...o }); d.constructor = Doc; return d }
const T = (name, ok) => { console.log((ok ? 'PASS  ' : 'FAIL  ') + name); if (!ok) process.exitCode = 1 }

let d = mk({ title: { en: 'Bus Tracker', hi: '', mr: '' } })
let r = await translateDoc(d)
T('new English text gets Hinglish + Marathi', r.status === 'ok' && d.get('title.mr') === 'MR:Bus Tracker' && d.get('tr.status') === 'ok')
T('hi is cut to the allowed length (max 12)', d.get('title.hi').length === 12)
calls = 0; r = await translateDoc(d)
T('saving unchanged English makes NO new API call', calls === 0 && r.status === 'unchanged')
d.set('title.en', 'Bus Tracking System'); r = await translateDoc(d)
T('edited English is translated again', calls === 1 && d.get('title.mr') === 'MR:Bus Tracking System')
d.set('title.mr', 'my own text'); calls = 0; r = await translateDoc(d)
T('manual text is not overwritten while English is unchanged', calls === 0 && d.get('title.mr') === 'my own text')
r = await translateDoc(d, { force: true })
T('Regenerate (force) overwrites on purpose', calls === 1 && d.get('title.mr') === 'MR:Bus Tracking System')
mode = 'fail'; d.set('title.en', 'Brand new title'); r = await translateDoc(d)
T('API failure: status failed, English kept, outdated translation removed', r.status === 'failed' && d.get('title.en') === 'Brand new title' && d.get('title.mr') === '')
mode = 'ok'; r = await translateDoc(d)
T('retry after failure works', r.status === 'ok' && d.get('title.mr') === 'MR:Brand new title')
d.set('title.en', ''); await translateDoc(d)
T('empty English clears translations', d.get('title.hi') === '' && d.get('title.mr') === '')
server.close()

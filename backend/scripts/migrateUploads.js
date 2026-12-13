// One-time helper: copies the files that are in backend/uploads (on this computer) into MongoDB, so the deployed website can show them.
// Safe to run more than once. It does not change your content and does not delete any file.
// Run:  npm run migrate:uploads
import fs from 'fs'
import path from 'path'
import mongoose from 'mongoose'
import { env, requireEnv } from '../src/config/env.js'
import Upload from '../src/models/Upload.js'
import Profile from '../src/models/Profile.js'
import Resume from '../src/models/Resume.js'
import Project from '../src/models/Project.js'
import Certificate from '../src/models/Certificate.js'
import Achievement from '../src/models/Achievement.js'
requireEnv('MONGODB_URI')
const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.pdf': 'application/pdf' }
const dir = path.resolve('uploads')
await mongoose.connect(env.MONGODB_URI)
let copied = 0, already = 0
for (const name of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
  const type = TYPES[path.extname(name).toLowerCase()]
  if (!type) continue
  if (await Upload.exists({ name })) { already++; continue }
  const data = fs.readFileSync(path.join(dir, name))
  await Upload.create({ name, contentType: type, size: data.length, data })
  copied++
  console.log('copied  ' + name)
}
// Which files does your content use? Warn about any that exist neither on this computer nor in MongoDB.
const used = new Set()
const add = (v) => [].concat(v || []).forEach((u) => typeof u === 'string' && u.startsWith('/uploads/') && used.add(path.basename(u)))
for (const p of await Profile.find()) add(p.photo)
for (const r of await Resume.find()) add(r.file)
for (const p of await Project.find()) add(p.images)
for (const c of await Certificate.find()) { add(c.image); add(c.file) }
for (const a of await Achievement.find()) add(a.images)
let missing = 0
for (const n of used) if (!(await Upload.exists({ name: n }))) { missing++; console.log('MISSING ' + n + '  (upload this one again from the admin panel)') }
console.log(`\nDone. Copied ${copied}, already in MongoDB ${already}, files used by your content ${used.size}, missing ${missing}.`)
await mongoose.disconnect()

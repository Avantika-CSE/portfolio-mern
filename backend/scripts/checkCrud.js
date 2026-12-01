// Checks on YOUR database that several skills, certificates and projects can exist side by side and be edited/deleted independently.
// It creates temporary entries named "ZZ-TEST ...", checks them, and always deletes them again. Your real content is never touched.
// Run:  npm run check:crud
import mongoose from 'mongoose'
import { env, requireEnv } from '../src/config/env.js'
import Skill from '../src/models/Skill.js'
import Project from '../src/models/Project.js'
import Certificate from '../src/models/Certificate.js'
requireEnv('MONGODB_URI')
const L = (s) => ({ en: s, hi: '', mr: '' })
let bad = 0
const T = (name, ok) => { console.log((ok ? 'PASS  ' : 'FAIL  ') + name); if (!ok) bad = 1 }
await mongoose.connect(env.MONGODB_URI)
try {
  for (const [name, Model, make] of [['skills', Skill, (n) => ({ name: 'ZZ-TEST ' + n })], ['projects', Project, (n) => ({ title: L('ZZ-TEST ' + n), technologies: ['A'] })], ['certificates', Certificate, (n) => ({ title: L('ZZ-TEST ' + n) })]]) {
    const before = await Model.countDocuments()
    const a = await new Model(make('one')).save(), b = await new Model(make('two')).save()
    T(`${name}: two entries added, count +2`, (await Model.countDocuments()) === before + 2)
    await Model.findByIdAndUpdate(a._id, { order: 5 })
    const b2 = await Model.findById(b._id)
    T(`${name}: editing one does not change the other`, b2.order === 0 && (b2.name || b2.title.en).endsWith('two'))
    await a.deleteOne()
    T(`${name}: deleting one keeps the other`, (await Model.countDocuments()) === before + 1 && Boolean(await Model.findById(b._id)))
    await b.deleteOne()
  }
  let rejected = false
  try { await new Project({ title: L('ZZ-TEST bad'), live: 'javascript:alert(1)' }).validate() } catch { rejected = true }
  T('projects: unsafe link is rejected', rejected)
} finally {
  await Promise.all([Skill.deleteMany({ name: /^ZZ-TEST/ }), Project.deleteMany({ 'title.en': /^ZZ-TEST/ }), Certificate.deleteMany({ 'title.en': /^ZZ-TEST/ })])
  await mongoose.disconnect()
}
process.exit(bad)

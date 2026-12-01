import mongoose from 'mongoose'
import { AppError, asyncHandler } from '../utils/http.js'
import { removeFiles } from '../utils/storage.js'
const SYSTEM = ['_id', 'id', 'createdAt', 'updatedAt', '__v']
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// One reusable controller for every list-type content (projects, certificates, ...). No limit on the number of entries.
export function crud(Model, { files = [], unique, label = 'entry' } = {}) {
  const keys = [...new Set(Object.keys(Model.schema.paths).map((k) => k.split('.')[0]))].filter((k) => !SYSTEM.includes(k))
  const pick = (b = {}) => Object.fromEntries(keys.filter((k) => k in b).map((k) => [k, b[k]]))
  const filesOf = (d) => files.flatMap((f) => Array.from([].concat(d.get(f) || [])))
  const find = async (id) => {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, 'Not found.')
    const d = await Model.findById(id)
    if (!d) throw new AppError(404, 'Not found.')
    return d
  }
  const out = (d) => d.toJSON()
  // Stops accidental duplicates (for example a double click on Save).
  const checkUnique = async (d) => {
    const v = unique && d.get(unique)
    if (!v) return
    const dup = await Model.findOne({ [unique]: new RegExp('^' + esc(String(v).trim()) + '$', 'i'), _id: { $ne: d._id } })
    if (dup) throw new AppError(409, `A ${label} named "${v}" already exists. Edit that one instead.`)
  }
  return {
    list: asyncHandler(async (req, res) => res.json(await Model.find().sort({ order: 1, createdAt: -1 }))),
    create: asyncHandler(async (req, res) => {
      const d = new Model(pick(req.body))
      await d.validate(); await checkUnique(d)
      await d.save()
      res.status(201).json(out(d))
    }),
    update: asyncHandler(async (req, res) => {
      const d = await find(req.params.id)
      const before = filesOf(d)
      d.set(pick(req.body))
      await d.validate(); await checkUnique(d)
      await d.save()
      const after = filesOf(d)
      await removeFiles(before.filter((u) => !after.includes(u)))
      res.json(out(d))
    }),
    remove: asyncHandler(async (req, res) => { const d = await find(req.params.id); await removeFiles(filesOf(d)); await d.deleteOne(); res.json({ ok: true }) }),
  }
}

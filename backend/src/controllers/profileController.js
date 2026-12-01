import Profile from '../models/Profile.js'
import Resume from '../models/Resume.js'
import { asyncHandler } from '../utils/http.js'
import { removeFiles, uploader, verifyUpload } from '../utils/storage.js'
export const getProfile = async () => (await Profile.findOne()) || Profile.create({})
export const getResume = async () => (await Resume.findOne()) || Resume.create({})
export const readProfile = asyncHandler(async (req, res) => res.json(await getProfile()))
export const saveProfile = asyncHandler(async (req, res) => {
  const p = await getProfile(), old = p.photo
  p.set(Object.fromEntries(['name', 'role', 'tagline', 'about', 'status', 'learning', 'photo', 'email'].filter((k) => k in (req.body || {})).map((k) => [k, req.body[k]])))
  await p.validate()
  await p.save()
  if (old && old !== p.photo) await removeFiles(old)
  res.json(p)
})
export const readResume = asyncHandler(async (req, res) => res.json(await getResume()))
export const saveResume = [uploader('pdf'), asyncHandler(async (req, res) => {
  const url = await verifyUpload(req.file, 'pdf')
  const r = await getResume(), old = r.file
  r.file = url; await r.save(); await removeFiles(old)
  res.json(r)
})]
export const deleteResume = asyncHandler(async (req, res) => { const r = await getResume(); await removeFiles(r.file); r.file = ''; await r.save(); res.json(r) })
// POST /admin/upload            -> image (JPG/PNG/WebP, 5 MB)
// POST /admin/upload?kind=pdf   -> PDF (10 MB), e.g. a certificate
export const uploadFile = (req, res, next) => {
  const kind = req.query.kind === 'pdf' ? 'pdf' : 'image'
  uploader(kind)(req, res, (err) => (err ? next(err) : verifyUpload(req.file, kind).then((url) => res.json({ url })).catch(next)))
}

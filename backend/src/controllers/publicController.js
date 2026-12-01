import Education from '../models/Education.js'
import Skill from '../models/Skill.js'
import Project from '../models/Project.js'
import Certificate from '../models/Certificate.js'
import Achievement from '../models/Achievement.js'
import Social from '../models/Social.js'
import { getProfile, getResume } from './profileController.js'
import { answerFrom } from '../utils/askEngine.js'
import { AppError, asyncHandler } from '../utils/http.js'
const live = { published: { $ne: false } }, sort = { order: 1, createdAt: -1 }
const all = (M) => M.find(live).sort(sort)
export const site = asyncHandler(async (req, res) => {
  const [profile, education, skills, projects, certificates, achievements, socials, resume] = await Promise.all([getProfile(), all(Education), all(Skill), all(Project), all(Certificate), all(Achievement), all(Social), getResume()])
  res.json({ profile: { ...profile.toJSON(), education }, skills, projects, certificates, achievements, socials, resume: { file: resume.file } })
})
export const ask = asyncHandler(async (req, res) => {
  const q = req.body?.question
  if (typeof q !== 'string' || q.trim().length < 2 || q.length > 300) throw new AppError(400, 'Please type a short question.')
  const l = (M) => M.find(live).sort(sort).lean()
  const [profile, education, skills, projects, certificates, achievements] = await Promise.all([getProfile().then((p) => p.toObject()), l(Education), l(Skill), l(Project), l(Certificate), l(Achievement)])
  res.json(answerFrom(q, { profile, education, skills, projects, certificates, achievements }))
})

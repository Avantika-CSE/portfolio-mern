import Project from '../models/Project.js'
import Certificate from '../models/Certificate.js'
import Achievement from '../models/Achievement.js'
import Skill from '../models/Skill.js'
import Education from '../models/Education.js'
import { env } from '../config/env.js'
import { translateDoc, translatorConfigured } from '../utils/translate.js'
import { AppError, asyncHandler } from '../utils/http.js'
import { getProfile } from './profileController.js'

export const status = (req, res) => res.json({ configured: translatorConfigured(), model: env.TRANSLATE_MODEL })

// Translates everything that is missing or out of date (or everything again with ?force=1). English is never changed.
export const runAll = asyncHandler(async (req, res) => {
  if (!translatorConfigured()) throw new AppError(400, 'Automatic translation is not set up. Add ANTHROPIC_API_KEY to the backend .env file and restart the backend.')
  const force = req.query.force === '1'
  const lists = await Promise.all([Project, Certificate, Achievement, Skill, Education].map((M) => M.find()))
  const docs = [await getProfile(), ...lists.flat()]
  let translated = 0, failed = 0, unchanged = 0, firstError = ''
  for (const d of docs) {
    const t = await translateDoc(d, { force })
    if (t.status === 'failed') { failed++; firstError ||= t.error } else if (t.changed) translated++; else unchanged++
    await d.save()
  }
  res.json({ translated, failed, unchanged, error: firstError })
})

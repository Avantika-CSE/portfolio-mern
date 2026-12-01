import { Router } from 'express'
import { requireAdmin } from '../middleware/auth.js'
import { crud } from '../controllers/crudController.js'
import { deleteResume, readProfile, readResume, saveProfile, saveResume, uploadFile } from '../controllers/profileController.js'
import { resetStats } from '../controllers/analyticsController.js'
import { list, markRead, remove } from '../controllers/contactController.js'
import Project from '../models/Project.js'
import Certificate from '../models/Certificate.js'
import Achievement from '../models/Achievement.js'
import Skill from '../models/Skill.js'
import Education from '../models/Education.js'
import Social from '../models/Social.js'
const r = Router()
r.use(requireAdmin) // everything below needs a valid admin login
for (const [path, Model, files, unique, label] of [['projects', Project, ['images'], 'title.en', 'project'], ['certificates', Certificate, ['image', 'file'], 'title.en', 'certificate'], ['achievements', Achievement, ['images'], 'title.en', 'achievement'], ['skills', Skill, [], 'name', 'skill'], ['education', Education, [], 'title.en', 'education entry'], ['socials', Social, [], undefined, 'link']]) {
  const c = crud(Model, { files, unique, label })
  r.route('/' + path).get(c.list).post(c.create)
  r.route(`/${path}/:id`).put(c.update).delete(c.remove)
}
r.route('/profile').get(readProfile).put(saveProfile)
r.route('/resume').get(readResume).post(saveResume).delete(deleteResume)
r.delete('/stats', resetStats) // clears the view counters (admin only)
r.post('/upload', uploadFile)
r.get('/messages', list)
r.patch('/messages/:id/read', markRead)
r.delete('/messages/:id', remove)
export default r

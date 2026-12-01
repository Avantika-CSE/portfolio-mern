import mongoose from 'mongoose'
import Message from '../models/Message.js'
import { sendNotification } from '../utils/mailer.js'
import { AppError, asyncHandler } from '../utils/http.js'
const oneLine = (s) => typeof s === 'string' && !/[\r\n]/.test(s)
export const submit = asyncHandler(async (req, res) => {
  const { name, email, subject, message, website, t } = req.body || {}
  if (website) return res.status(201).json({ ok: true }) // honeypot: bots fill the hidden field; pretend it worked
  const age = Date.now() - Number(t)
  if (!(age >= 3000 && age < 864e5)) throw new AppError(400, 'Please take a moment and try again.')
  const bad = []
  if (!oneLine(name) || name.trim().length < 2 || name.length > 80) bad.push('Enter your name (2-80 characters).')
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email) || email.length > 120 || /[\r\n]/.test(email)) bad.push('Enter a valid email address.')
  if (!oneLine(subject) || subject.trim().length < 3 || subject.length > 150) bad.push('Enter a subject (3-150 characters).')
  if (typeof message !== 'string' || message.trim().length < 10 || message.length > 3000) bad.push('Write a message (10-3000 characters).')
  if (bad.length) throw new AppError(400, bad.join(' '))
  const doc = await Message.create({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() })
  try { await sendNotification(doc); doc.emailed = true } catch (e) { doc.emailError = String(e.message).slice(0, 200) }
  await doc.save() // the message is always kept, even if the email could not be sent
  res.status(201).json({ ok: true })
})
const one = async (id) => { if (!mongoose.isValidObjectId(id)) throw new AppError(404, 'Not found.'); const m = await Message.findById(id); if (!m) throw new AppError(404, 'Not found.'); return m }
export const list = asyncHandler(async (req, res) => res.json(await Message.find().sort({ createdAt: -1 })))
export const markRead = asyncHandler(async (req, res) => { const m = await one(req.params.id); m.read = true; res.json(await m.save()) })
export const remove = asyncHandler(async (req, res) => { await (await one(req.params.id)).deleteOne(); res.json({ ok: true }) })

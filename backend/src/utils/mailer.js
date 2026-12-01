import nodemailer from 'nodemailer'
import { env } from '../config/env.js'
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
let tx
const transport = () => (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS ? (tx ||= nodemailer.createTransport({ host: env.SMTP_HOST, port: env.SMTP_PORT, secure: env.SMTP_PORT === 465, auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } })) : null)
export async function sendNotification(m) {
  const t = transport()
  if (!t || !env.NOTIFY_EMAIL) throw new Error('Email is not configured (SMTP_* and NOTIFY_EMAIL in .env).')
  await t.sendMail({
    from: env.MAIL_FROM, to: env.NOTIFY_EMAIL, replyTo: m.email, subject: `Portfolio message: ${m.subject}`,
    text: `Name: ${m.name}\nEmail: ${m.email}\nSubject: ${m.subject}\n\n${m.message}`,
    html: `<p><b>Name:</b> ${esc(m.name)}<br><b>Email:</b> ${esc(m.email)}<br><b>Subject:</b> ${esc(m.subject)}</p><p style="white-space:pre-wrap">${esc(m.message)}</p>`,
  })
}

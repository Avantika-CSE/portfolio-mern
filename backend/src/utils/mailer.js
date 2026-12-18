import nodemailer from 'nodemailer'
import { env } from '../config/env.js'
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
let tx
const transport = () => (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS ? (tx ||= nodemailer.createTransport({ host: env.SMTP_HOST, port: env.SMTP_PORT, secure: env.SMTP_PORT === 465, auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } })) : null)
// Option 1 (works on free hosting such as Render): Brevo's web API, sent over HTTPS. Needs BREVO_API_KEY, MAIL_FROM (a sender verified in Brevo) and NOTIFY_EMAIL.
async function sendViaBrevo(m) {
  if (!env.MAIL_FROM || !env.NOTIFY_EMAIL) throw new Error('Email is not configured (MAIL_FROM and NOTIFY_EMAIL in .env).')
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 15000)
  let res
  try {
    res = await fetch(`${env.BREVO_BASE_URL}/v3/smtp/email`, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: 'Portfolio website', email: env.MAIL_FROM }, to: [{ email: env.NOTIFY_EMAIL }], replyTo: { email: m.email, name: m.name },
        subject: `Portfolio message: ${m.subject}`,
        textContent: `Name: ${m.name}\nEmail: ${m.email}\nSubject: ${m.subject}\n\n${m.message}`,
        htmlContent: `<p><b>Name:</b> ${esc(m.name)}<br><b>Email:</b> ${esc(m.email)}<br><b>Subject:</b> ${esc(m.subject)}</p><p style="white-space:pre-wrap">${esc(m.message)}</p>`,
      }),
    })
  } catch (e) { throw new Error(e.name === 'AbortError' ? 'The email service took too long.' : 'Could not reach the email service.') } finally { clearTimeout(timer) }
  if (res.ok) return
  const d = await res.json().catch(() => ({}))
  throw new Error(res.status === 401 ? 'The Brevo API key was rejected. Check BREVO_API_KEY.' : `Brevo refused the email (${res.status}): ${String(d.message || 'unknown reason').slice(0, 150)}`)
}

export async function sendNotification(m) {
  if (env.BREVO_API_KEY) return sendViaBrevo(m)
  const t = transport()
  if (!t || !env.NOTIFY_EMAIL) throw new Error('Email is not configured (BREVO_API_KEY, or SMTP_*, and NOTIFY_EMAIL in .env).')
  await t.sendMail({
    from: env.MAIL_FROM, to: env.NOTIFY_EMAIL, replyTo: m.email, subject: `Portfolio message: ${m.subject}`,
    text: `Name: ${m.name}\nEmail: ${m.email}\nSubject: ${m.subject}\n\n${m.message}`,
    html: `<p><b>Name:</b> ${esc(m.name)}<br><b>Email:</b> ${esc(m.email)}<br><b>Subject:</b> ${esc(m.subject)}</p><p style="white-space:pre-wrap">${esc(m.message)}</p>`,
  })
}

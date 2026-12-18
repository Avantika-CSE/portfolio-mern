import 'dotenv/config'
const e = process.env
export const env = {
  PORT: Number(e.PORT) || 5000, NODE_ENV: e.NODE_ENV || 'development', MONGODB_URI: e.MONGODB_URI, JWT_SECRET: e.JWT_SECRET,
  CLIENT_ORIGIN: (e.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()),
  SMTP_HOST: e.SMTP_HOST, SMTP_PORT: Number(e.SMTP_PORT) || 587, SMTP_USER: e.SMTP_USER, SMTP_PASS: e.SMTP_PASS,
  MAIL_FROM: e.MAIL_FROM || e.SMTP_USER, BREVO_API_KEY: e.BREVO_API_KEY, BREVO_BASE_URL: (e.BREVO_BASE_URL || 'https://api.brevo.com').replace(/\/$/, ''), NOTIFY_EMAIL: e.NOTIFY_EMAIL, ADMIN_EMAIL: e.ADMIN_EMAIL, ADMIN_PASSWORD: e.ADMIN_PASSWORD,
}
export function requireEnv(...keys) {
  const miss = keys.filter((k) => !env[k])
  if (miss.length) { console.error(`\nMissing in .env: ${miss.join(', ')}\nCopy .env.example to .env and fill these in.\n`); process.exit(1) }
  if (keys.includes('JWT_SECRET') && env.JWT_SECRET.length < 32) { console.error('\nJWT_SECRET must be at least 32 characters.\n'); process.exit(1) }
}

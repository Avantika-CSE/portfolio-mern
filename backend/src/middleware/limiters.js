import rateLimit from 'express-rate-limit'
const lim = (windowMs, limit, message = 'Too many requests. Please slow down and try again later.') => rateLimit({ windowMs, limit, standardHeaders: true, legacyHeaders: false, message: { message } })
export const apiLimiter = lim(60_000, 300)
export const loginLimiter = lim(15 * 60_000, 10, 'Too many login attempts. Try again in 15 minutes.')
export const contactLimiter = lim(60 * 60_000, 5, 'You have sent several messages. Please try again later.')
export const askLimiter = lim(60_000, 30)
export const viewLimiter = lim(60_000, 120)

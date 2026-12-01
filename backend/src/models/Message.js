import { model } from './common.js'
export default model('Message', { name: String, email: String, subject: String, message: String, read: { type: Boolean, default: false }, emailed: { type: Boolean, default: false }, emailError: { type: String, default: '' } })

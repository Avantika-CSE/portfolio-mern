import { model, loc, img } from './common.js'
export default model('Profile', {
  name: { type: String, trim: true, maxlength: 80, default: 'Your Name' }, role: loc(false, 200), tagline: loc(false, 300), about: loc(), status: loc(false, 120), learning: loc(false, 200),
  photo: img, email: { type: String, trim: true, maxlength: 120, default: '', validate: { validator: (v) => !v || /^\S+@\S+\.\S+$/.test(v), message: 'Enter a valid email address.' } },
})

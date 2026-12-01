import { model, url, order, published } from './common.js'
export default model('Social', { platform: { type: String, required: [true, 'Platform name is required.'], trim: true, maxlength: 40 }, url: { ...url, required: [true, 'The link is required.'] }, order, published })

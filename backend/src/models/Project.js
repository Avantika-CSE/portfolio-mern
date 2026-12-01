import { model, loc, url, imgs, order, published } from './common.js'
export default model('Project', { title: loc(true, 150), summary: loc(false, 300), description: loc(), technologies: { type: [{ type: String, trim: true, maxlength: 40 }], default: [] }, images: imgs, live: url, github: url, order, published })

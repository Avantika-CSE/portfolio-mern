import { model, loc, imgs, order, published } from './common.js'
export default model('Achievement', { title: loc(true, 150), date: Date, description: loc(false, 1500), images: imgs, order, published })

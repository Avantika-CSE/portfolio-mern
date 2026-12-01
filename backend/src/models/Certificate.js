import { model, loc, img, order, published } from './common.js'
export default model('Certificate', { title: loc(true, 150), issuer: loc(false, 150), date: Date, description: loc(false, 1000), image: img, file: img, order, published })

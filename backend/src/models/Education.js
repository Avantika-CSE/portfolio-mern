import { model, loc, order, published } from './common.js'
export default model('Education', { title: loc(true, 150), place: loc(false, 150), year: loc(false, 40), order, published })

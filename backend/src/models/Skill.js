import { model, loc, order, published } from './common.js'
export default model('Skill', { name: { type: String, required: [true, 'Skill name is required.'], trim: true, maxlength: 60 }, category: loc(false, 60), order, published })

import { createContext, useContext } from 'react'
import { strings } from './i18n/strings.js'
const Ctx = createContext(null)
export const useI18n = () => useContext(Ctx)
// The site is English only. Content from the admin panel is stored as {en, hi, mr}; only the English part is shown.
export function I18nProvider({ children }) {
  const t = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replace('{' + a + '}', b), strings[k] ?? k)
  const L = (x) => (Array.isArray(x) ? x.map(L) : x && typeof x === 'object' ? x.en || '' : x)
  return <Ctx.Provider value={{ t, L }}>{children}</Ctx.Provider>
}

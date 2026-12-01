import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from './api.js'
const Ctx = createContext(null), St = createContext({})
export const useSite = () => useContext(Ctx)
export const useSiteStatus = () => useContext(St)
export function SiteProvider({ children }) {
  const [d, setD] = useState(null)
  const [error, setError] = useState(false)
  const load = useCallback(() => { setError(false); api.site().then(setD).catch(() => setError(true)) }, [])
  useEffect(() => { load() }, [load])
  return <St.Provider value={{ error, reload: load }}><Ctx.Provider value={d}>{children}</Ctx.Provider></St.Provider>
}

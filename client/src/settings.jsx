import { createContext, useContext, useEffect, useState } from 'react'
import { API } from './api'
import { shop, slides, delivery } from './siteData'

// Used until the admin saves his own settings
const defaults = { offer: shop.offer, inside: delivery.insideDhaka, outside: delivery.outsideDhaka, slides }
const SettingsContext = createContext(null)
export const useSettings = () => useContext(SettingsContext)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaults)

  function apply(saved) {
    setSettings({
      ...defaults,
      ...(saved.inside !== undefined && saved),
      slides: saved.slides?.length ? saved.slides : defaults.slides,
    })
  }

  useEffect(() => {
    fetch(`${API}/api/settings`).then((res) => (res.ok ? res.json() : {})).then(apply).catch(() => {})
  }, [])

  return <SettingsContext.Provider value={{ ...settings, apply }}>{children}</SettingsContext.Provider>
}

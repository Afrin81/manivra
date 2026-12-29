import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { API } from './api'
import { categories as defaults } from './siteData'

const CategoriesContext = createContext(null)
export const useCategories = () => useContext(CategoriesContext)

export function CategoriesProvider({ children }) {
  const [categories, setCategories] = useState(defaults)
  const reload = useCallback(() => fetch(`${API}/api/categories`)
    .then((res) => (res.ok ? res.json() : Promise.reject()))
    .then(setCategories)
    .catch(() => {}), [])
  useEffect(() => { reload() }, [reload])
  return <CategoriesContext.Provider value={{ categories, reload }}>{children}</CategoriesContext.Provider>
}

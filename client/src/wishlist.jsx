import { createContext, useContext, useEffect, useState } from 'react'

const WishlistContext = createContext(null)
export const useWishlist = () => useContext(WishlistContext)

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('wishlist'))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(load)
  useEffect(() => localStorage.setItem('wishlist', JSON.stringify(ids)), [ids])
  const toggle = (id) => setIds((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))
  return <WishlistContext.Provider value={{ ids, toggle }}>{children}</WishlistContext.Provider>
}

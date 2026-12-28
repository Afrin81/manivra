import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)
const same = (a, b) => a.id === b.id && a.size === b.size

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('cart'))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load)
  useEffect(() => localStorage.setItem('cart', JSON.stringify(items)), [items])

  function add(item) {
    setItems((list) => {
      const found = list.find((i) => same(i, item))
      if (!found) return [...list, item]
      return list.map((i) => (same(i, item) ? { ...item, qty: Math.min(i.qty + item.qty, item.stock) } : i))
    })
  }
  const setQty = (item, qty) => setItems((list) => list.map((i) => (same(i, item) ? { ...i, qty: Math.max(1, Math.min(qty, i.stock)) } : i)))
  const remove = (item) => setItems((list) => list.filter((i) => !same(i, item)))
  const count = items.reduce((sum, i) => sum + i.qty, 0)

  return <CartContext.Provider value={{ items, setItems, add, setQty, remove, count }}>{children}</CartContext.Provider>
}
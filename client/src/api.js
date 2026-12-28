import { useEffect, useState } from 'react'

export const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export function useProducts(category) {
  const url = `${API}/api/products${category ? `?category=${encodeURIComponent(category)}` : ''}`
  const [result, setResult] = useState({})

  useEffect(() => {
    const controller = new AbortController()
    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Request failed')
        return res.json()
      })
      .then((products) => setResult({ url, products }))
      .catch((error) => {
        if (error.name !== 'AbortError') setResult({ url, products: [], failed: true })
      })
    return () => controller.abort()
  }, [url])

  const ready = result.url === url
  return { products: ready ? result.products : [], loading: !ready, failed: ready && result.failed }
}
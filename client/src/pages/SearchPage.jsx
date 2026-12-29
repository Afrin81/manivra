import { useSearchParams } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''

  function type(value) {
    const next = new URLSearchParams(params)
    next.set('q', value)
    setParams(next, { replace: true })
  }

  return (
    <section className="mx-auto min-h-[60vh] max-w-6xl px-4 py-12">
      <h1 className="mb-6 text-center font-display text-4xl">Search</h1>
      <input type="search" autoFocus aria-label="Search products" placeholder="Search necklace, ring, bangles…" value={q}
        onChange={(e) => type(e.target.value)} className="mb-6 w-full border border-gold bg-white px-4 py-3" />
      <ProductGrid search={q} />
    </section>
  )
}
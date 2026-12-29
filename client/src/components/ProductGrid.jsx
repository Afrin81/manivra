import { useSearchParams } from 'react-router-dom'
import { useProducts } from '../api'
import ProductCard from './ProductCard'

export default function ProductGrid({ category, limit, search = '' }) {
  const { products, loading, failed } = useProducts(category)
  // Filters live in the address bar, so Back keeps them
  const [params, setParams] = useSearchParams()
  const sort = params.get('sort') || 'new'
  const max = Number(params.get('max')) || 0
  const inStock = params.get('stock') === '1'

  function setFilter(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  if (loading) return <p className="text-center">Loading products…</p>
  if (failed) return <p className="text-center">Sorry, products could not be loaded. Please try again.</p>
  if (!products.length) return <p className="text-center">New pieces are coming soon.</p>

  const term = search.trim().toLowerCase()
  const shown = products.filter((p) =>
    `${p.name} ${p.category}`.toLowerCase().includes(term) && (!max || p.price <= max) && (!inStock || p.stock > 0))
  if (sort === 'low') shown.sort((a, b) => a.price - b.price)
  if (sort === 'high') shown.sort((a, b) => b.price - a.price)
  const field = 'border border-gold bg-white px-3 py-2 text-sm'

  return (
    <>
      {!limit && (
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <select aria-label="Sort products" value={sort} onChange={(e) => setFilter('sort', e.target.value)} className={field}>
            <option value="new">Newest first</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
          <input type="number" min="0" aria-label="Maximum price" placeholder="Max price (৳)" value={max || ''}
            onChange={(e) => setFilter('max', e.target.value)} className={`${field} w-36`} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={inStock} onChange={(e) => setFilter('stock', e.target.checked ? '1' : '')} /> In stock only
          </label>
          <span className="ml-auto text-sm">{shown.length} {shown.length === 1 ? 'product' : 'products'}</span>
        </div>
      )}
      {!shown.length && <p className="text-center">No products match your search.</p>}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {shown.slice(0, limit).map((p) => <ProductCard key={p._id} product={p} />)}
      </div>
    </>
  )
}
import { useProducts } from '../api'
import ProductCard from './ProductCard'

export default function ProductGrid({ category, limit }) {
  const { products, loading, failed } = useProducts(category)

  if (loading) return <p className="text-center">Loading products…</p>
  if (failed) return <p className="text-center">Sorry, products could not be loaded. Please try again.</p>
  if (!products.length) return <p className="text-center">New pieces are coming soon.</p>

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {products.slice(0, limit).map((p) => <ProductCard key={p._id} product={p} />)}
    </div>
  )
}
import { Link } from 'react-router-dom'
import { useProducts } from '../api'
import { useWishlist } from '../wishlist'
import ProductCard from '../components/ProductCard'

export default function WishlistPage() {
  const { ids } = useWishlist()
  const { products, loading, failed } = useProducts()
  const saved = products.filter((p) => ids.includes(p._id))

  return (
    <section className="mx-auto min-h-[60vh] max-w-6xl px-4 py-12">
      <h1 className="mb-8 text-center font-display text-4xl">Your wishlist</h1>
      {loading && <p className="text-center">Loading…</p>}
      {failed && <p className="text-center">Could not load your wishlist. Please try again.</p>}
      {!loading && !failed && !saved.length && (
        <p className="text-center">Nothing saved yet. Tap the heart on a product. <Link to="/" className="underline">Start shopping</Link></p>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {saved.map((p) => <ProductCard key={p._id} product={p} />)}
      </div>
    </section>
  )
}

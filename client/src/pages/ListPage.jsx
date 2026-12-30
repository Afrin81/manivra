import { useProducts } from '../api'
import ProductCard from '../components/ProductCard'
import ProductGrid from '../components/ProductGrid'

const titles = { shop: 'All products', new: 'New arrivals', best: 'Best sellers' }

export default function ListPage({ type }) {
  const { products, loading, failed } = useProducts()
  // Products arrive newest first
  const list = type === 'best' ? products.filter((p) => p.bestSeller) : products.filter((p) => p.newArrival)

  return (
    <section className="mx-auto min-h-[60vh] max-w-6xl px-4 py-14">
      <h1 className="mb-10 text-center font-display text-5xl">{titles[type]}</h1>
      {type === 'shop' ? <ProductGrid /> : (
        <>
          {loading && <p className="text-center">Loading…</p>}
          {failed && <p className="text-center">Products could not be loaded. Please try again.</p>}
          {!loading && !failed && !list.length && <p className="text-center">New pieces are coming soon.</p>}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {list.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </>
      )}
    </section>
  )
}

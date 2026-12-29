import { useParams } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'
import { useCategories } from '../categories'

export default function Category() {
  const { slug } = useParams()
  const name = useCategories().categories.find((c) => c.slug === slug)?.name ?? slug
  return (
    <section className="mx-auto min-h-[60vh] max-w-6xl px-4 py-16">
      <h1 className="mb-10 text-center font-display text-5xl capitalize">{name}</h1>
      <ProductGrid category={slug} />
    </section>
  )
}

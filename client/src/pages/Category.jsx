import { useParams } from 'react-router-dom'
import ProductGrid from '../components/ProductGrid'

export default function Category() {
  const { slug } = useParams()
  return (
    <section className="mx-auto min-h-[60vh] max-w-6xl px-4 py-16">
      <h1 className="mb-10 text-center font-display text-5xl capitalize">{slug}</h1>
      <ProductGrid category={slug} />
    </section>
  )
}
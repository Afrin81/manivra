import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { API, useProducts } from '../api'
import ProductCard from '../components/ProductCard'

function Details({ product: p }) {
  const photos = [p.image, p.hoverImage].filter(Boolean)
  const [photo, setPhoto] = useState(photos[0])
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('center')
  const { products } = useProducts(p.category)
  const related = products.filter((item) => item._id !== p._id).slice(0, 4)

  function move(e) {
    const box = e.currentTarget.getBoundingClientRect()
    setOrigin(`${((e.clientX - box.left) / box.width) * 100}% ${((e.clientY - box.top) / box.height) * 100}%`)
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <p className="mb-6 text-sm">
        <Link to="/">Home</Link> / <Link to={`/category/${p.category}`} className="capitalize">{p.category}</Link> / {p.name}
      </p>
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className={`aspect-[4/5] overflow-hidden border border-gold bg-champagne ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
            onClick={(e) => { move(e); setZoom(!zoom) }} onMouseMove={move} onMouseLeave={() => setZoom(false)}>
            <img src={photo} alt={p.name} style={{ transformOrigin: origin }}
              className={`h-full w-full object-cover transition-transform duration-500 ${zoom ? 'scale-[2.2]' : ''}`} />
          </div>
          {photos.length > 1 && (
            <div className="mt-3 flex gap-3">
              {photos.map((src, i) => (
                <button key={src} aria-label={`Photo ${i + 1}`} onClick={() => setPhoto(src)}
                  className={`h-24 w-20 cursor-pointer border-2 ${photo === src ? 'border-gold' : 'border-transparent'}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <h1 className="font-display text-4xl md:text-5xl">{p.name}</h1>
          <p className="mt-4 text-2xl">৳{p.price} {p.oldPrice > p.price && <s className="ml-3 text-lg text-taupe">৳{p.oldPrice}</s>}</p>
          <p className="mt-3">{p.stock > 0 ? 'In stock' : 'Sold out'}</p>
          {p.sizes?.length > 0 && <p className="mt-3">Available sizes: {p.sizes.join(', ')}</p>}
          {p.description && <p className="mt-6 whitespace-pre-line leading-relaxed">{p.description}</p>}
        </div>
      </div>
      {related.length > 0 && (
        <>
          <h2 className="mb-8 mt-16 text-center font-display text-4xl">You may also like</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((item) => <ProductCard key={item._id} product={item} />)}
          </div>
        </>
      )}
    </section>
  )
}

export default function ProductPage() {
  const { id } = useParams()
  const [result, setResult] = useState({})

  useEffect(() => {
    fetch(`${API}/api/products/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((product) => setResult({ id, product }))
      .catch(() => setResult({ id }))
  }, [id])

  if (result.id !== id) return <p className="min-h-[60vh] py-24 text-center">Loading…</p>
  if (!result.product) return <p className="min-h-[60vh] py-24 text-center">Sorry, this product is not available.</p>
  return <Details key={id} product={result.product} />
}
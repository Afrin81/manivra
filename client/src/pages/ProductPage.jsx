import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { API, useProducts } from '../api'
import ProductCard from '../components/ProductCard'
import Reviews from '../components/Reviews'
import { useCategories } from '../categories'
import { useCart } from '../cart'
import Heart from '../components/Heart'

function Details({ product: p }) {
  const photos = [p.image, p.hoverImage, ...(p.images ?? [])].filter(Boolean)
  const [photo, setPhoto] = useState(photos[0])
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('center')
  const { products } = useProducts(p.category)
  const related = products.filter((item) => item._id !== p._id).slice(0, 4)

  const { add } = useCart()
  const categoryName = useCategories().categories.find((c) => c.slug === p.category)?.name ?? p.category
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')

  function addToCart() {
    if (p.sizes?.length && !size) return setNote('Please choose a size')
    add({ id: p._id, size, qty, name: p.name, price: p.price, image: p.image, stock: p.stock })
    setNote('Added to your cart')
  }

  function move(e) {
    const box = e.currentTarget.getBoundingClientRect()
    setOrigin(`${((e.clientX - box.left) / box.width) * 100}% ${((e.clientY - box.top) / box.height) * 100}%`)
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <p className="mb-6 text-sm">
        <Link to="/">Home</Link> / <Link to={`/category/${p.category}`} className="capitalize">{categoryName}</Link> / {p.name}
      </p>
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className={`aspect-[4/5] overflow-hidden border border-gold bg-champagne ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
            onClick={(e) => { move(e); setZoom(!zoom) }} onMouseMove={move} onMouseLeave={() => setZoom(false)}>
            <img src={photo} alt={p.name} style={{ transformOrigin: origin }}
              className={`h-full w-full object-cover transition-transform duration-500 ${zoom ? 'scale-[2.2]' : ''}`} />
          </div>
          {photos.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-3">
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
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display text-4xl md:text-5xl">{p.name}</h1>
            <Heart id={p._id} />
          </div>
          <p className="mt-4 text-2xl">৳{p.price} {p.oldPrice > p.price && <s className="ml-3 text-lg text-taupe">৳{p.oldPrice}</s>}</p>
          <p className="mt-3">{p.stock > 0 ? 'In stock' : 'Sold out'}</p>
          {p.sizes?.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span>Size:</span>
              {p.sizes.map((s) => (
                <button key={s} aria-pressed={size === s} onClick={() => { setSize(s); setNote('') }}
                  className={`min-w-10 cursor-pointer border border-gold px-3 py-1.5 ${size === s ? 'bg-espresso text-ivory' : ''}`}>{s}</button>
              ))}
            </div>
          )}
          {p.stock > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-4 border border-gold px-2">
                <button aria-label="Less" className="cursor-pointer px-2 py-2" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <span>{qty}</span>
                <button aria-label="More" className="cursor-pointer px-2 py-2" onClick={() => setQty(Math.min(p.stock, qty + 1))}>+</button>
              </div>
              <button className="cursor-pointer bg-espresso px-10 py-3 text-ivory" onClick={addToCart}>Add to cart</button>
            </div>
          )}
          {note && <p role="status" className="mt-3">{note} {note.startsWith('Added') && <Link to="/cart" className="underline">View cart</Link>}</p>}
          {p.description && <p className="mt-6 whitespace-pre-line leading-relaxed">{p.description}</p>}
        </div>
      </div>
      <Reviews productId={p._id} />
      <p className="mt-12 text-center">
        <Link to={`/category/${p.category}`} className="inline-block border border-gold px-8 py-3">View all {categoryName}</Link>
      </p>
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

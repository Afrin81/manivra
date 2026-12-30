import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCategories } from '../categories'
import { useSettings } from '../settings'
import ProductCard from '../components/ProductCard'
import Story from '../components/Story'
import { Stars, useReviews } from '../components/Reviews'
import { useProducts } from '../api'

const hide = (e) => (e.target.style.display = 'none')

function Reveal({ label, title, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.1) ref.current.classList.add('show')
      else if (!entry.isIntersecting) ref.current.classList.remove('show')
    }, { threshold: [0, 0.1] })
    watcher.observe(ref.current)
    return () => watcher.disconnect()
  }, [])
  return (
    <section ref={ref} className="reveal mx-auto mt-20 max-w-6xl px-4">
      <p className="text-center text-sm text-[#9a6f0f]">✦ {label} ✦</p>
      <h2 className="mb-10 mt-2 text-center font-display text-4xl md:text-5xl">{title}</h2>
      {children}
    </section>
  )
}

export default function Home() {
  const { slides, content } = useSettings()
  const { categories } = useCategories()
  const reviews = useReviews()
  const { products } = useProducts()
  const best = products.filter((p) => p.bestSeller)
  const fresh = products.filter((p) => p.newArrival)
  const [index, setCurrent] = useState(0)
  const current = index % slides.length
  useEffect(() => {
    const timer = setTimeout(() => setCurrent((current + 1) % slides.length), 5000)
    return () => clearTimeout(timer)
  }, [current, slides.length])

  return (
    <>
      <div className="relative h-[68vh] min-h-[26rem] overflow-hidden bg-champagne">
        {slides.map((s, i) => (
          <div key={i} inert={i !== current}
            className={`absolute inset-0 transition-opacity duration-1000 ${i === current ? 'opacity-100' : 'opacity-0'}`}>
            <img key={s.image} src={s.image} alt="" onError={hide} className="h-full w-full object-cover" />
            <div className="hero-text absolute inset-0 flex flex-col items-start justify-center px-6 md:px-24">
              <p className="mb-3 text-sm text-[#f8e7a1]">✦ The Manivra collection</p>
              <h1 className="max-w-xl font-display text-5xl italic text-ivory md:text-7xl">{s.title}</h1>
              <Link to={s.link} className="mt-8 inline-block bg-espresso px-10 py-4">Shop now</Link>
            </div>
          </div>
        ))}
        <div className="absolute bottom-5 flex w-full justify-center gap-2">
          {slides.map((s, i) => (
            <button key={i} aria-label={`Slide ${i + 1}`} onClick={() => setCurrent(i)}
              className={`h-1.5 transition-all ${i === current ? 'w-8 bg-gold' : 'w-4 bg-taupe'}`} />
          ))}
        </div>
      </div>

      <ul className="grid gap-3 bg-espresso px-4 py-5 text-center text-[#f8e7a1] sm:grid-cols-3">
        {content.highlights.split('\n').filter(Boolean).map((line) => <li key={line}>✦ {line}</li>)}
      </ul>

      <Reveal label="Find your style" title="Shop by category">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => (
            <Link key={c.slug} to={`/category/${c.slug}`} className="group text-center">
              <div className="aspect-[3/4] overflow-hidden rounded-t-full border border-gold bg-champagne">
                <img key={c.image} src={c.image} alt="" onError={hide} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              </div>
              <p className="mt-3 font-display text-2xl">{c.name}</p>
            </Link>
          ))}
        </div>
      </Reveal>

      {fresh.length > 0 && (
        <Reveal label="Just in" title="New arrivals">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {fresh.slice(0, 8).map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
          {fresh.length > 8 && (
            <p className="mt-10 text-center">
              <Link to="/new-arrivals" className="inline-block bg-espresso px-10 py-3 text-ivory">View all</Link>
            </p>
          )}
        </Reveal>
      )}

      {best.length > 0 && (
        <Reveal label="Most loved" title="Best sellers">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {best.slice(0, 8).map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
          {best.length > 8 && (
            <p className="mt-10 text-center">
              <Link to="/best-sellers" className="inline-block bg-espresso px-10 py-3 text-ivory">View all</Link>
            </p>
          )}
        </Reveal>
      )}
      <Story content={content} categories={categories} />

      {reviews.length > 0 && (
        <Reveal label="Kind words" title="What our customers say">
          <div className="grid gap-4 md:grid-cols-3">
            {reviews.slice(0, 3).map((r) => (
              <figure key={r._id} className="rounded-2xl border border-gold bg-white p-6 text-center">
                <Stars value={r.rating} />
                <blockquote className="mt-3 font-display text-xl italic">{r.text}</blockquote>
                <figcaption className="mt-3 text-sm text-taupe">{r.name} · {r.productName}</figcaption>
              </figure>
            ))}
          </div>
        </Reveal>
      )}
    </>
  )
}
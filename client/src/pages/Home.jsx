import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCategories } from '../categories'
import { useSettings } from '../settings'
import ProductGrid from '../components/ProductGrid'
import ProductCard from '../components/ProductCard'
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
  const best = useProducts().products.filter((p) => p.bestSeller).slice(0, 8)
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
            <img src={s.image} alt="" onError={hide} className="h-full w-full object-cover" />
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
                <img src={c.image} alt="" onError={hide} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              </div>
              <p className="mt-3 font-display text-2xl">{c.name}</p>
            </Link>
          ))}
        </div>
      </Reveal>

      {best.length > 0 && (
        <Reveal label="Most loved" title="Best sellers">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {best.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </Reveal>
      )}

      <Reveal label="Just in" title="New arrivals">
        <ProductGrid limit={8} />
      </Reveal>

      <Reveal label="Our story" title={content.storyTitle}>
        <div className="grid items-center gap-14 md:grid-cols-2">
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rounded-t-full border border-gold p-3">
              <div className="aspect-[3/4] overflow-hidden rounded-t-full bg-champagne">
                <img src={content.storyImage || undefined} alt="" onError={hide} className="h-full w-full object-cover transition duration-[1.5s] hover:scale-110" />
              </div>
            </div>
            <svg viewBox="0 0 120 120" aria-hidden="true" className="seal absolute -bottom-8 -right-3 h-32 w-32 rounded-full bg-espresso shadow-xl">
              <path id="ring" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" fill="none" />
              <text fill="#f8e7a1" fontSize="10.5"><textPath href="#ring" textLength="272">✦ CHOSEN WITH LOVE ✦ MANIVRA</textPath></text>
              <text x="60" y="69" textAnchor="middle" fill="#d4af37" fontSize="26">✦</text>
            </svg>
          </div>
          <div className="text-center md:text-left">
            <span aria-hidden="true" className="font-display text-8xl leading-none text-gold">“</span>
            <p className="-mt-6 font-display text-4xl italic leading-tight md:text-5xl">{content.storyQuote}</p>
            <p className="mt-6 leading-relaxed">{content.storyText}</p>
            <ul className="mt-8 border-t border-gold">
              {categories.slice(0, 5).map((c, i) => (
                <li key={c.slug} className="border-b border-gold">
                  <Link to={`/category/${c.slug}`} className="group flex items-center gap-4 py-3 transition-all hover:bg-champagne hover:px-3">
                    <span className="text-xs text-gold">0{i + 1}</span>
                    <span className="font-display text-2xl">{c.name}</span>
                    <span className="ml-auto transition group-hover:translate-x-2">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCategories } from '../categories'
import { useSettings } from '../settings'
import ProductGrid from '../components/ProductGrid'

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
  const { slides } = useSettings()
  const { categories } = useCategories()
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
        <li>✦ Cash on Delivery</li>
        <li>✦ Delivery all over Bangladesh</li>
        <li>✦ Elegant designs for every occasion</li>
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

      <Reveal label="Just in" title="New arrivals">
        <ProductGrid limit={8} />
      </Reveal>

      <Reveal label="Our story" title="Jewellery with a soul">
        <div className="grid items-center gap-8 bg-espresso p-6 text-ivory md:grid-cols-2 md:p-12">
          <div className="h-96 overflow-hidden border border-[#d4af37]">
            <img src="/images/p1.jpg" alt="Necklace worn with a saree" onError={hide} className="h-full w-full object-cover transition duration-1000 hover:scale-110" />
          </div>
          <div className="text-center md:text-left">
            <p className="font-display text-3xl italic text-[#f8e7a1]">For the moments you want to remember.</p>
            <p className="mt-4">Necklaces, bangles, earrings, rings and bracelets, chosen to make every day feel a little more special.</p>
            <Link to="/category/necklace" className="mt-6 inline-block bg-espresso px-8 py-3">Explore necklaces</Link>
          </div>
        </div>
      </Reveal>
    </>
  )
}

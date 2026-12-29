import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../cart'
import Heart from './Heart'

// Products added after this date are marked New
const newSince = Date.now() - 30 * 24 * 60 * 60 * 1000
const hide = (e) => (e.target.style.display = 'none')
const badge = 'rounded-full px-3 py-1 text-xs font-medium'

export default function ProductCard({ product: p }) {
  const { add } = useCart()
  const navigate = useNavigate()
  const [added, setAdded] = useState(false)
  const off = p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0
  const soldOut = p.stock === 0
  const hasSizes = p.sizes?.length > 0
  const page = `/product/${p._id}`

  function quickAdd() {
    if (hasSizes) return navigate(page)
    add({ id: p._id, size: '', qty: 1, name: p.name, price: p.price, image: p.image, stock: p.stock })
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <article className="group/card flex flex-col overflow-hidden rounded-2xl border border-champagne bg-white shadow-sm transition duration-500 hover:-translate-y-1.5 hover:border-gold hover:shadow-xl">
      <div className="relative aspect-[4/5] overflow-hidden bg-champagne">
        <Link to={page} aria-label={p.name}>
          <img src={p.image || undefined} alt={p.name} onError={hide} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover/card:scale-110" />
          {p.hoverImage && <img src={p.hoverImage} alt="" onError={hide} className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover/card:scale-105 group-hover/card:opacity-100" />}
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {off > 0 && <span className={`${badge} bg-espresso text-ivory`}>−{off}%</span>}
          {p.bestSeller && <span className={`${badge} bg-gold text-espresso`}>★ Best seller</span>}
          {new Date(p.createdAt).getTime() > newSince && <span className={`${badge} bg-ivory text-espresso`}>New</span>}
          {soldOut && <span className={`${badge} bg-taupe text-white`}>Sold out</span>}
        </div>
        <Heart id={p._id} className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow" />
        {/* Always visible on phones, slides up on computers */}
        <div className="absolute inset-x-2 bottom-3 flex justify-center gap-2 transition duration-500 [@media(hover:hover)]:translate-y-20 [@media(hover:hover)]:group-hover/card:translate-y-0 [@media(hover:hover)]:group-focus-within/card:translate-y-0">
          <button onClick={quickAdd} disabled={soldOut} className="cursor-pointer rounded-full bg-espresso px-4 py-2 text-xs text-ivory shadow-lg transition hover:bg-black disabled:cursor-default disabled:bg-taupe sm:px-6 sm:text-sm">
            {soldOut ? 'Sold out' : added ? 'Added ✓' : hasSizes ? 'Choose size' : 'Add to cart'}
          </button>
          <Link to={page} aria-label={`View ${p.name}`} className="grid h-9 w-9 shrink-0 place-items-center self-center rounded-full bg-white shadow-lg transition hover:bg-gold">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </Link>
        </div>
      </div>
      <Link to={page} className="block p-4 text-center">
        <h3 className="font-display text-xl">{p.name}</h3>
        <p className="mt-1 font-medium">৳{p.price} {off > 0 && <s className="ml-2 text-sm font-normal text-taupe">৳{p.oldPrice}</s>}</p>
      </Link>
    </article>
  )
}

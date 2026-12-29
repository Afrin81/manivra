import { Link } from 'react-router-dom'
import Heart from './Heart'
const hide = (e) => (e.target.style.display = 'none')

// Products added after this date are marked New
const newSince = Date.now() - 30 * 24 * 60 * 60 * 1000

export default function ProductCard({ product: p }) {
  const off = p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0
  return (
    <div className="relative">
    <Link to={`/product/${p._id}`} className="block">
    <article className="group transition active:scale-[0.98]">
      <div className="relative aspect-[4/5] overflow-hidden bg-champagne">
        <img src={p.image} alt={p.name} onError={hide}
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
        <img src={p.hoverImage} alt="" onError={hide}
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover:scale-105 group-hover:opacity-100" />
        {new Date(p.createdAt).getTime() > newSince && (
          <span className="absolute right-3 top-3 bg-gold px-2 py-1 text-xs font-medium text-espresso">New</span>
        )}
        {(off > 0 || p.stock === 0) && (
          <span className="absolute left-3 top-3 bg-espresso px-2 py-1 text-xs text-ivory">
            {p.stock === 0 ? 'Sold out' : `${off}% off`}
          </span>
        )}
      </div>
      <h3 className="mt-3 pr-9 font-display text-xl">{p.name}</h3>
      <p>৳{p.price} {off > 0 && <s className="ml-2 text-sm text-taupe">৳{p.oldPrice}</s>}</p>
    </article>
    </Link>
    <Heart id={p._id} className="absolute bottom-0 right-0" />
    </div>
  )
}

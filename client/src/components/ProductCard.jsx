const hide = (e) => (e.target.style.display = 'none')

export default function ProductCard({ product: p }) {
  const off = Math.round((1 - p.price / p.oldPrice) * 100)
  return (
    <article className="group transition active:scale-[0.98]">
      <div className="relative aspect-[4/5] overflow-hidden bg-champagne">
        <img src={p.image} alt={p.name} onError={hide}
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
        <img src={p.hoverImage} alt="" onError={hide}
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover:scale-105 group-hover:opacity-100" />
        <span className="absolute left-3 top-3 bg-espresso px-2 py-1 text-xs text-ivory">{off}% off</span>
      </div>
      <h3 className="mt-3 font-display text-xl">{p.name}</h3>
      <p>৳{p.price} <s className="ml-2 text-sm text-taupe">৳{p.oldPrice}</s></p>
    </article>
  )
}

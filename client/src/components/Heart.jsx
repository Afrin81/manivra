import { useWishlist } from '../wishlist'

export default function Heart({ id, className = '' }) {
  const { ids, toggle } = useWishlist()
  const saved = ids.includes(id)
  return (
    <button type="button" aria-pressed={saved} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
      onClick={() => toggle(id)} className={`cursor-pointer p-1 transition hover:scale-125 ${className}`}>
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
        <path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z" />
      </svg>
    </button>
  )
}

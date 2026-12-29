import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCart } from '../cart'
import { useWishlist } from '../wishlist'
import { useSettings } from '../settings'
import { shop, categories } from '../siteData'

const linkStyle = 'relative py-1 after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:bg-gold after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100'

const icons = {
  Search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l4 4',
  Account: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM5 20c0-4 3-6 7-6s7 2 7 6',
  Wishlist: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z',
  Cart: 'M5 8h14l-1 12H6L5 8ZM9 10V7a3 3 0 0 1 6 0v3',
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const { count } = useCart()
  const { ids } = useWishlist()
  const { offer } = useSettings()
  const navigate = useNavigate()
  const [note, setNote] = useState('')
  const [hasLogo, setHasLogo] = useState(true)
  return (
    <>
      <p className="bg-espresso px-4 py-2 text-center text-sm text-ivory">{offer}</p>
      <header className="sticky top-0 z-20 border-b border-champagne bg-ivory/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-1.5">
          <Link to="/" aria-label={shop.name} className="block">
            {hasLogo ? (
              <img src="/images/logo.png" alt={shop.name} onError={() => setHasLogo(false)}
                className="h-14 w-auto transition duration-300 hover:scale-105 md:h-[68px]" />
            ) : (
              <span className="font-display text-4xl">{shop.name}</span>
            )}
          </Link>
          <button className="border border-espresso px-3 py-1 md:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Close' : 'Menu'}
          </button>
          <nav className={`${open ? 'flex' : 'hidden'} w-full flex-col items-start gap-3 md:flex md:w-auto md:flex-row md:gap-8`}>
            {categories.map((c) => (
              <NavLink key={c.slug} to={`/category/${c.slug}`} onClick={() => setOpen(false)}
                className={({ isActive }) => `${linkStyle} ${isActive ? 'after:scale-x-100' : 'after:scale-x-0'}`}>
                {c.name}
              </NavLink>
            ))}
          </nav>
          <div className="order-last flex w-full justify-end gap-4 md:w-auto">
            {Object.entries(icons).map(([label, path]) => (
              <button key={label} aria-label={label} title={label}
                onClick={() => (label !== 'Account' ? (setNote(''), navigate(`/${label.toLowerCase()}`)) : setNote(`${label} is coming soon`))}
                className="relative cursor-pointer transition hover:-translate-y-0.5 hover:text-gold">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d={path} />
                </svg>
                {label === 'Wishlist' && ids.length > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-espresso px-1.5 text-xs text-ivory">{ids.length}</span>}
                {label === 'Cart' && count > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-espresso px-1.5 text-xs text-ivory">{count}</span>}
              </button>
            ))}
          </div>
        </div>
        {note && <p role="status" className="pb-2 text-center text-sm text-taupe">{note}</p>}
      </header>
    </>
  )
}

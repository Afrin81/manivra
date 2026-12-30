import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { FaChevronDown } from 'react-icons/fa6'
import { shop } from '../siteData'
import { useCart } from '../cart'
import { useWishlist } from '../wishlist'
import { useSettings } from '../settings'
import { useCategories } from '../categories'

const icons = {
  Search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l4 4',
  Account: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM5 20c0-4 3-6 7-6s7 2 7 6',
  Wishlist: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z',
  Cart: 'M5 8h14l-1 12H6L5 8ZM9 10V7a3 3 0 0 1 6 0v3',
}
const style = ({ isActive }) => `py-2 text-sm uppercase tracking-widest transition hover:text-gold ${isActive ? 'text-gold' : ''}`

export default function Header() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { offer, content } = useSettings()
  const { categories } = useCategories()
  const { count } = useCart()
  const { ids } = useWishlist()
  // Menus remember the page they were opened on, so they close on a new page
  const [menuAt, setMenu] = useState(null)
  const [dropAt, setDrop] = useState(null)
  const menu = menuAt === pathname
  const drop = dropAt === pathname
  const counts = { Cart: count, Wishlist: ids.length }

  const close = () => { setMenu(null); setDrop(null) }

  return (
    <>
      <p className="bg-espresso px-4 py-2 text-center text-sm text-ivory">{offer}</p>
      <header className="sticky top-0 z-40 border-b border-champagne bg-ivory">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-1.5">
          <Link to="/" aria-label={shop.name}><img src={content.logo} alt={shop.name} className="h-14 w-auto md:h-[68px]" /></Link>

          <button className="ml-auto border border-espresso px-3 py-1 md:hidden" aria-expanded={menu} onClick={() => setMenu(menu ? null : pathname)}>
            {menu ? 'Close' : 'Menu'}
          </button>

          <nav className={`${menu ? 'flex' : 'hidden'} order-last w-full flex-col items-start gap-2 md:order-none md:flex md:w-auto md:flex-row md:items-center md:gap-9`}>
            <NavLink to="/" end onClick={close} className={style}>Home</NavLink>
            <div className="relative w-full md:w-auto" onMouseLeave={() => setDrop(null)}
              onMouseEnter={() => window.matchMedia('(hover: hover)').matches && setDrop(pathname)}>
              <button aria-expanded={drop} onClick={() => setDrop(drop ? null : pathname)}
                className="flex cursor-pointer items-center gap-2 py-2 text-sm uppercase tracking-widest hover:text-gold">
                Shop <FaChevronDown className={`text-xs transition ${drop ? 'rotate-180' : ''}`} />
              </button>
              {drop && (
                <div className="w-full md:absolute md:left-1/2 md:top-full md:w-56 md:-translate-x-1/2 md:pt-2">
                  <div className="flex flex-col border-gold bg-white py-2 md:border md:shadow-xl">
                    {[{ name: 'All products', to: '/shop' }, ...categories.map((c) => ({ name: c.name, to: `/category/${c.slug}` }))].map((item) => (
                      <Link key={item.to} to={item.to} onClick={close} className="px-5 py-2.5 transition hover:bg-champagne hover:pl-7">{item.name}</Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <NavLink to="/new-arrivals" onClick={close} className={style}>New Arrivals</NavLink>
            <NavLink to="/best-sellers" onClick={close} className={style}>Best Sellers</NavLink>
          </nav>

          <div className="flex gap-4">
            {Object.entries(icons).map(([label, path]) => (
              <button key={label} aria-label={label} title={label} onClick={() => navigate(`/${label.toLowerCase()}`)}
                className="relative cursor-pointer transition hover:-translate-y-0.5 hover:text-gold">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={path} /></svg>
                {counts[label] > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-espresso px-1.5 text-xs text-ivory">{counts[label]}</span>}
              </button>
            ))}
          </div>
        </div>
      </header>
    </>
  )
}

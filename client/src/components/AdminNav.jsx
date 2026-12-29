import { Link, NavLink, useNavigate } from 'react-router-dom'

const links = [['/admin/dashboard', 'Dashboard'], ['/admin/orders', 'Orders'], ['/admin/earnings', 'Earnings'], ['/admin', 'Products'],
  ['/admin/categories', 'Categories'], ['/admin/reviews', 'Reviews'], ['/admin/content', 'Content'], ['/admin/settings', 'Settings']]

// Sidebar on computers, top bar on phones
export default function AdminNav() {
  const navigate = useNavigate()

  function logout() {
    localStorage.removeItem('adminToken')
    navigate('/admin/login', { replace: true })
  }

  return (
    <aside className="mb-6 rounded-xl bg-espresso p-3 text-ivory lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:mb-0 lg:flex lg:w-60 lg:flex-col lg:rounded-none lg:p-5">
      <p className="px-2 font-display text-3xl">Manivra <span className="block font-sans text-xs text-gold">Admin panel</span></p>
      <nav aria-label="Admin" className="mt-3 flex gap-1 overflow-x-auto lg:mt-8 lg:flex-col">
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end
            className={({ isActive }) => `shrink-0 rounded-lg px-4 py-2.5 text-sm transition ${isActive ? 'bg-gold font-medium text-espresso' : 'hover:bg-white/10'}`}>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-3 flex justify-between gap-4 border-t border-white/20 px-2 pt-3 text-sm lg:mt-auto lg:flex-col">
        <Link to="/" className="hover:underline">View website ↗</Link>
        <button type="button" onClick={logout} className="cursor-pointer text-left hover:underline">Log out</button>
      </div>
    </aside>
  )
}

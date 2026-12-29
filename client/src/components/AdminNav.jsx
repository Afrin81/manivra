import { NavLink, useNavigate } from 'react-router-dom'

const links = [['/admin', 'Products'], ['/admin/orders', 'Orders'], ['/admin/categories', 'Categories'], ['/admin/settings', 'Settings']]

export default function AdminNav() {
  const navigate = useNavigate()

  function logout() {
    localStorage.removeItem('adminToken')
    navigate('/admin/login', { replace: true })
  }

  return (
    <nav aria-label="Admin" className="mb-8 flex flex-wrap items-center gap-2 border-b border-gold pb-4">
      {links.map(([to, label]) => (
        <NavLink key={to} to={to} end
          className={({ isActive }) => `border border-gold px-4 py-2 text-sm ${isActive ? 'bg-espresso text-ivory' : 'bg-white'}`}>
          {label}
        </NavLink>
      ))}
      <button type="button" onClick={logout} className="ml-auto cursor-pointer text-sm underline">Log out</button>
    </nav>
  )
}

import { Link } from 'react-router-dom'
import { shop } from '../siteData'
import { useCategories } from '../categories'
import { useSettings } from '../settings'

export default function Footer() {
  const { content } = useSettings()
  const { categories } = useCategories()
  return (
    <footer className="mt-20 px-4 py-12">
      <div className="mx-auto grid max-w-6xl gap-8 text-center sm:grid-cols-3 sm:text-left">
        <div>
          <p className="font-display text-3xl">{shop.name}</p>
          <p className="mt-2 text-sm">{content.footerNote}</p>
        </div>
        <nav className="flex flex-col gap-2 text-sm">
          <p className="font-display text-xl">Shop</p>
          {categories.map((c) => <Link key={c.slug} to={`/category/${c.slug}`} className="hover:underline">{c.name}</Link>)}
        </nav>
        <nav className="flex flex-col gap-2 text-sm">
          <p className="font-display text-xl">Information</p>
          {Object.entries(content.pages).map(([slug, page]) => <Link key={slug} to={`/${slug}`} className="hover:underline">{page.title}</Link>)}
        </nav>
      </div>
      <p className="mt-10 text-center text-sm">© {new Date().getFullYear()} {shop.name}. All rights reserved.</p>
    </footer>
  )
}

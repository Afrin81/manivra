import { shop } from '../siteData'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-gold bg-champagne px-4 py-10 text-center">
      <p className="font-display text-3xl">{shop.name}</p>
      <p className="mt-2 text-sm">© {new Date().getFullYear()} {shop.name}. All rights reserved.</p>
    </footer>
  )
}

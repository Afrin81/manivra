import { Link } from 'react-router-dom'
import { FaEnvelope, FaFacebookF, FaInstagram, FaTiktok, FaWhatsapp } from 'react-icons/fa6'
import { shop } from '../siteData'
import { useCategories } from '../categories'
import { useSettings } from '../settings'

const heading = 'mb-5 text-xs uppercase tracking-[0.3em] text-[#d4af37]'
const link = 'w-fit opacity-80 transition hover:translate-x-1 hover:text-[#f3df9b] hover:opacity-100'

export default function Footer() {
  const { categories } = useCategories()
  const { content } = useSettings()
  const digits = (content.whatsapp ?? '').replace(/\D/g, '')
  const whatsapp = digits && `https://wa.me/${digits.startsWith('0') ? `88${digits}` : digits}`
  const social = [['Instagram', content.instagram, FaInstagram], ['Facebook', content.facebook, FaFacebookF], ['TikTok', content.tiktok, FaTiktok]]

  return (
    <footer className="mt-24 px-6 pb-8 pt-16">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-4xl">{shop.name}</p>
          <p className="mt-3 text-sm leading-relaxed opacity-80">{content.footerNote}</p>
          <div className="mt-6 flex gap-3">
            {social.map(([name, url, Icon]) => url && (
              <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name}
                className="grid h-11 w-11 place-items-center rounded-full border border-[#d4af37] text-lg transition hover:-translate-y-1 hover:bg-[#d4af37] hover:text-[#3a0a12]">
                <Icon />
              </a>
            ))}
          </div>
        </div>
        <nav aria-label="Shop" className="flex flex-col gap-3 text-sm">
          <p className={heading}>Shop</p>
          {categories.map((c) => <Link key={c.slug} to={`/category/${c.slug}`} className={link}>{c.name}</Link>)}
        </nav>
        <nav aria-label="Information" className="flex flex-col gap-3 text-sm">
          <p className={heading}>Information</p>
          {Object.entries(content.pages).map(([slug, page]) => <Link key={slug} to={`/${slug}`} className={link}>{page.title}</Link>)}
        </nav>
        <div className="flex flex-col gap-4 text-sm">
          <p className={heading}>Get in touch</p>
          {whatsapp && <a href={whatsapp} target="_blank" rel="noreferrer" className={`${link} flex items-center gap-3`}><FaWhatsapp className="text-lg" />{content.whatsapp}</a>}
          {content.email && <a href={`mailto:${content.email}`} className={`${link} flex items-center gap-3 break-all`}><FaEnvelope className="text-lg" />{content.email}</a>}
          <Link to="/contact" className="mt-1 w-fit border border-[#d4af37] px-5 py-2.5 text-xs uppercase tracking-widest transition hover:bg-[#d4af37] hover:text-[#3a0a12]">Contact us</Link>
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-6xl border-t border-[#d4af37]/40 pt-6 text-center text-xs opacity-70">© {new Date().getFullYear()} {shop.name}. All rights reserved.</p>
    </footer>
  )
}

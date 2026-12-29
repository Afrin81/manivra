import { FaWhatsapp } from 'react-icons/fa6'
import { useSettings } from '../settings'

export default function WhatsAppButton() {
  const { content } = useSettings()
  const digits = (content.whatsapp ?? '').replace(/\D/g, '')
  if (!digits) return null
  // Local numbers (01…) need the country code
  const number = digits.startsWith('0') ? `88${digits}` : digits
  return (
    <a href={`https://wa.me/${number}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
      className="no-print fixed bottom-5 right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-xl transition hover:scale-110">
      <FaWhatsapp className="h-8 w-8" />
    </a>
  )
}

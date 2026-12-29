import { contact, pages } from './info'

// Starting text. The admin's saved content replaces it.
export const defaultContent = {
  logo: '/images/logo.png',
  ...contact,
  whatsapp: '',
  tiktok: '',
  footerNote: 'Cash on Delivery across Bangladesh',
  highlights: 'Cash on Delivery\nDelivery all over Bangladesh\nElegant designs for every occasion',
  storyTitle: 'Jewellery with a soul',
  storyQuote: 'For the moments you want to remember.',
  storyText: 'Necklaces, bangles, earrings, rings and bracelets, chosen to make every day feel a little more special.',
  storyImage: '/images/p1.jpg',
  pages: Object.fromEntries(Object.entries(pages).map(([key, p]) => [key, { title: p.title, text: p.text.join('\n\n') }])),
}

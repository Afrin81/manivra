// Shop text and photos. Put photos in client/public/images
export const shop = { name: 'Manivra', offer: 'Cash on Delivery across Bangladesh' }

export const slides = [
  { image: '/images/hero1.jpg', title: 'Quiet pieces, lasting glow', link: '/category/necklace' },
  { image: '/images/hero2.jpg', title: 'Made for your moments', link: '/category/earrings' },
]

export const categories = ['Necklace', 'Bangles', 'Earrings', 'Rings', 'Bracelet'].map((name) => ({
  name,
  slug: name.toLowerCase(),
  image: `/images/${name.toLowerCase()}.jpg`,
}))

// Sample products until the database is connected
export const products = [
  ['Pearl Necklace', 650, 800],
  ['Golden Bangles', 850, 1000],
  ['Stone Earrings', 350, 450],
  ['Classic Ring', 250, 320],
].map(([name, price, oldPrice], i) => ({
  id: i + 1, name, price, oldPrice,
  image: `/images/p${i + 1}.jpg`,
  hoverImage: `/images/p${i + 1}b.jpg`,
}))

// Delivery charges in taka
export const delivery = { insideDhaka: 70, outsideDhaka: 120 }
// Fill in the client's details. Empty contact lines stay hidden.
export const contact = {
  phone: '',
  email: '',
  facebook: '', // full link, starting with https://
  instagram: '',
  address: '',
}

export const pages = {
  about: {
    title: 'About us',
    text: ['Manivra offers necklaces, bangles, earrings, rings and bracelets for your everyday and special moments.'],
  },
  contact: { title: 'Contact us', text: ['For questions about an order, please contact us and tell us your order number.'] },
  returns: { title: 'Return and exchange', text: ['[Ask the client: how many days, which items, and who pays the delivery charge.]'] },
  privacy: {
    title: 'Privacy policy',
    text: [
      'When you order, we collect your name, mobile number, delivery address and any note you write.',
      'We use these details to confirm and deliver your order. They are stored in our database and order spreadsheet, and shared with the delivery service when needed.',
      'Your cart is saved in your own browser. Contact us if you want your details corrected or removed.',
    ],
  },
  terms: {
    title: 'Terms',
    text: [
      'Orders are paid by Cash on Delivery. We may call you to confirm an order before sending it.',
      'An order may be cancelled if we cannot reach you or an item is unavailable.',
      'Product colours can look slightly different on different screens.',
    ],
  },
}

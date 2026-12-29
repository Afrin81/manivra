import { contact, pages } from '../info'

export default function InfoPage({ name }) {
  const page = pages[name]
  return (
    <section className="mx-auto min-h-[60vh] max-w-2xl px-4 py-16">
      <h1 className="mb-8 text-center font-display text-4xl">{page.title}</h1>
      {page.text.map((line) => <p key={line} className="mb-4 leading-relaxed">{line}</p>)}
      {name === 'contact' && (
        <ul className="mt-6 space-y-2">
          {contact.phone && <li>Phone: <a className="underline" href={`tel:${contact.phone}`}>{contact.phone}</a></li>}
          {contact.email && <li>Email: <a className="underline" href={`mailto:${contact.email}`}>{contact.email}</a></li>}
          {contact.facebook && <li><a className="underline" href={contact.facebook} target="_blank" rel="noreferrer">Facebook</a></li>}
          {contact.instagram && <li><a className="underline" href={contact.instagram} target="_blank" rel="noreferrer">Instagram</a></li>}
          {contact.address && <li>Address: {contact.address}</li>}
        </ul>
      )}
    </section>
  )
}

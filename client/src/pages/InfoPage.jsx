import { useSettings } from '../settings'

export default function InfoPage({ name }) {
  const { content } = useSettings()
  const page = content.pages[name]
  return (
    <section className="mx-auto min-h-[60vh] max-w-2xl px-4 py-16">
      <h1 className="mb-8 text-center font-display text-4xl">{page.title}</h1>
      <p className="whitespace-pre-line leading-relaxed">{page.text}</p>
      {name === 'contact' && (
        <ul className="mt-6 space-y-2">
          {content.phone && <li>Phone: <a className="underline" href={`tel:${content.phone}`}>{content.phone}</a></li>}
          {content.email && <li>Email: <a className="underline" href={`mailto:${content.email}`}>{content.email}</a></li>}
          {content.facebook && <li><a className="underline" href={content.facebook} target="_blank" rel="noreferrer">Facebook</a></li>}
          {content.instagram && <li><a className="underline" href={content.instagram} target="_blank" rel="noreferrer">Instagram</a></li>}
          {content.address && <li>Address: {content.address}</li>}
        </ul>
      )}
    </section>
  )
}

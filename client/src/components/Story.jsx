import { Link } from 'react-router-dom'

const Divider = () => (
  <div aria-hidden="true" className="my-6 flex items-center justify-center gap-4 text-[#d4af37]">
    <span className="h-px w-20 bg-gradient-to-r from-transparent to-[#d4af37]" />
    <span className="text-xs">◆</span>
    <span className="h-px w-20 bg-gradient-to-l from-transparent to-[#d4af37]" />
  </div>
)

export default function Story({ content }) {
  return (
    <section className="relative mt-24 bg-[#1d0509] bg-cover bg-center px-4 py-20 text-center text-[#fbf5ea] md:bg-fixed md:py-32"
      style={{ backgroundImage: content.storyImage ? `url("${content.storyImage}")` : undefined }}>
      {/* Soft veil so the text stays readable on any photo */}
      <div className="absolute inset-0 bg-[#1d0509]/70" />
      <div className="relative mx-auto max-w-2xl border border-[#d4af37]/70 p-2">
        <div className="border border-[#d4af37]/40 bg-[#3a0a12]/75 px-6 py-14 backdrop-blur-sm md:px-14">
          <p className="text-xs uppercase tracking-[0.4em] text-[#d4af37]">Our story</p>
          <h2 className="mt-5 font-display text-4xl md:text-6xl">{content.storyTitle}</h2>
          <Divider />
          <p className="font-display text-2xl italic text-[#f3df9b]">{content.storyQuote}</p>
          <p className="mx-auto mt-5 max-w-md leading-loose text-[#fbf5ea]/85">{content.storyText}</p>
          <Link to="/search" className="mt-9 inline-block border border-[#d4af37] px-10 py-4 text-xs uppercase tracking-[0.3em] transition duration-500 hover:bg-[#d4af37] hover:text-[#3a0a12]">
            Explore the collection
          </Link>
        </div>
      </div>
    </section>
  )
}

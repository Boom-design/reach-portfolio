import { useState } from 'react'
import { profile } from '../../data/profile'
import Carousel from './Carousel'
import Certificates from './Certificates'
import Section from './Section'
import Team from './Team'

// Small line icons for the facts row under each project.
const ICONS = {
  film: 'M4 4h16v16H4z M8 4v16 M16 4v16 M4 8h4 M4 12h4 M4 16h4 M16 8h4 M16 12h4 M16 16h4',
  calendar: 'M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0z M8 6H5a3 3 0 0 0 3 4 M16 6h3a3 3 0 0 1-3 4 M12 13v4 M8 20h8 M9 17h6',
  clapper: 'M4 10h16v10H4z M4 10l2-5 14 0-2 5 M9 5l-2 5 M14 5l-2 5',
  pen: 'M4 20l4-1 11-11-3-3L5 16z M14 7l3 3',
  star: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
  play: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M10 8.5v7l6-3.5z',
}

function FactIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}

export default function Projects() {
  const [open, setOpen] = useState(null) // project whose image is shown full screen

  return (
    <Section id="projects" eyebrow="Projects" title="My Projects">
      {/* Each card spans 4 rows of the parent grid (image, text, team, bottom) using subgrid,
          so the team boxes and buttons line up across cards with different text lengths. */}
      <div className="grid gap-x-8 md:grid-cols-2 xl:grid-cols-3">
        {profile.projects.map((p) => (
          <article
            key={p.title}
            className="group row-span-4 mb-8 grid grid-rows-subgrid gap-0 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition hover:border-accent/40"
          >
            {/* Image: click to view it full screen */}
            <button
              type="button"
              onClick={() => setOpen(p)}
              className={`relative aspect-[4/3] overflow-hidden ${p.imageBg === 'light' ? 'bg-[#f9f8f6]' : 'bg-space-800'}`}
              aria-label={`View ${p.title} full size`}
            >
              {/* Dark images (like a portrait poster) show whole, over a blurred copy of themselves */}
              {p.imageBg !== 'light' && (
                <img src={p.thumb} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl" />
              )}
              <img
                src={p.image}
                alt={p.imageAlt}
                loading="lazy"
                className={`relative h-full w-full object-contain transition duration-500 group-hover:scale-105 ${
                  p.imageBg === 'light' ? 'p-6' : 'drop-shadow-[0_10px_30px_rgba(0,0,0,0.6)]'
                }`}
              />
            </button>

            {/* Row 2: title and description. Without a team it also takes row 3, so a long text here
                (like the logo's) doesn't push the other cards' team boxes down. */}
            <div className={`px-6 pt-6 sm:px-8 sm:pt-8 ${p.team ? '' : 'row-span-2'}`}>
              <h3 className="text-2xl font-bold text-white">{p.title}</h3>
              {p.badge && (
                <p className="mt-3 inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-3 py-1 text-sm font-bold text-space-950 shadow-[0_0_20px_rgba(251,191,36,0.35)]">
                  <span aria-hidden="true">🏆</span>
                  {p.badge}
                </p>
              )}
              {p.heading && <p className="mt-3 font-semibold text-accent">{p.heading}</p>}
              <p className="mt-4 leading-relaxed text-slate-300">{p.text}</p>

              {p.points && (
                <ul className="mt-5 space-y-3">
                  {p.points.map((pt) => (
                    <li key={pt.text} className="flex gap-3 text-slate-300">
                      <span className="text-lg leading-6" aria-hidden="true">
                        {pt.emoji}
                      </span>
                      <span className="leading-relaxed">{pt.text}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Row 3: team */}
            {p.team && (
              <div className="px-6 sm:px-8">
                <Team members={p.team} limit={3} oneColumn />
              </div>
            )}

            {/* Row 4: facts row, then the watch button pinned to the very bottom */}
            <div className="flex flex-col justify-end px-6 pt-6 pb-6 sm:px-8 sm:pb-8">
              <ul className="flex flex-wrap gap-2">
                {p.facts.map((f) => (
                  <li
                    key={f.label}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-slate-200"
                  >
                    <span className="text-accent">
                      <FactIcon name={f.icon} />
                    </span>
                    {f.label}
                  </li>
                ))}
              </ul>
              {p.screening && (
                <a
                  href={`#${p.screening.id}`}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-space-950 transition hover:bg-accent"
                >
                  <span aria-hidden="true">▶</span>
                  {p.screening.videos.length > 1 ? 'Watch trailer & full film' : 'Watch trailer'}
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Screening blocks: trailer and full film, one after the other */}
      {profile.projects
        .filter((p) => p.screening)
        .map((p) => (
          <div key={p.screening.id} id={p.screening.id} className="mt-24 scroll-mt-20">
            <div className="text-center">
              <h3 className="text-3xl font-bold text-white sm:text-4xl">{p.title}</h3>
              <p className="mx-auto mt-3 max-w-2xl text-slate-400 italic">{p.screening.tagline}</p>
              {p.badge && (
                <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-3 py-1 text-sm font-bold text-space-950">
                  <span aria-hidden="true">🏆</span>
                  {p.badge}
                </p>
              )}
            </div>

            <div className="mx-auto mt-10 max-w-4xl space-y-12">
              {p.screening.videos.map((v, i) => (
                <figure key={v.src}>
                  <figcaption className="mb-3 flex items-baseline justify-between gap-4">
                    <span className="text-lg font-semibold text-white">{v.title}</span>
                    <span className="text-sm text-slate-400">{v.duration}</span>
                  </figcaption>
                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
                    <video
                      className="aspect-video w-full"
                      src={v.src}
                      poster={v.poster}
                      controls
                      playsInline
                      // The trailer loads its first details right away; the long film only loads when played.
                      preload={i === 0 ? 'metadata' : 'none'}
                    />
                  </div>
                </figure>
              ))}
            </div>
          </div>
        ))}

      <Certificates />

      {open && (
        <Carousel
          title={open.title}
          images={[{ src: open.image, thumb: open.thumb, caption: open.imageAlt }]}
          onClose={() => setOpen(null)}
        />
      )}
    </Section>
  )
}

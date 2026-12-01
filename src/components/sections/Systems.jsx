import { useState } from 'react'
import { profile } from '../../data/profile'
import Carousel from './Carousel'
import Section from './Section'
import Team from './Team'

// Build the image list for a system from its folder and captions (NN.jpg, numbered from 01).
const imagesOf = (system) =>
  system.captions.map((caption, i) => {
    const file = `${String(i + 1).padStart(2, '0')}.jpg`
    return {
      src: `/systems/${system.folder}/${file}`,
      thumb: `/systems/${system.folder}/thumbs/${file}`,
      caption,
    }
  })

export default function Systems() {
  const [open, setOpen] = useState(null) // { system, index } while the carousel is open

  return (
    <Section id="systems" eyebrow="Systems" title="Systems I've Built">
      <div className="grid gap-6 md:grid-cols-2">
        {profile.systems.map((s) => {
          const images = imagesOf(s)
          return (
            <article
              key={s.title}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition hover:-translate-y-1 hover:border-accent/40"
            >
              {/* Cover screenshot: click to open the carousel at the first image */}
              <button
                type="button"
                onClick={() => setOpen({ system: s, index: 0 })}
                className="relative aspect-[16/10] overflow-hidden bg-space-800"
                aria-label={`Open ${s.title} screenshots`}
              >
                <img
                  src={images[0].src}
                  alt={`${s.title} — ${images[0].caption}`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                />
                <span className="absolute right-3 bottom-3 rounded-full bg-space-950/80 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                  {images.length} photos
                </span>
                {s.link && (
                  <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-emerald-500/90 px-3 py-1 text-xs font-semibold text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    Live
                  </span>
                )}
              </button>

              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-medium tracking-wide text-accent uppercase">{s.subject}</p>
                <h3 className="mt-1 text-xl font-semibold text-white">{s.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">{s.text}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {s.tags.map((tag) => (
                    <li key={tag} className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                      {tag}
                    </li>
                  ))}
                </ul>
                {s.team && <Team members={s.team} />}
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setOpen({ system: s, index: 0 })}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-accent hover:bg-accent/10"
                  >
                    View more
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                  {s.link && (
                    <a
                      href={s.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-space-950 transition hover:bg-accent"
                    >
                      Visit live site
                      <span aria-hidden="true">&#8599;</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {open && (
        <Carousel
          title={open.system.title}
          images={imagesOf(open.system)}
          startIndex={open.index}
          onClose={() => setOpen(null)}
        />
      )}
    </Section>
  )
}

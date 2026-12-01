import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { profile } from '../../data/profile'
import Carousel from './Carousel'

const { featured, tabs, items } = profile.certificates

const src = (c) => `/certificates/${c.id}.jpg`
const thumb = (c) => `/certificates/thumbs/${c.id}.jpg`
const toImages = (list) => list.map((c) => ({ src: src(c), thumb: thumb(c), caption: c.title }))

const CATEGORY_ICON = { Multimedia: '🎬', Seminar: '🎓', Sports: '🏸' }

function CertCard({ cert, onOpen, small }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition hover:-translate-y-1 hover:border-accent/40">
      <button
        type="button"
        onClick={onOpen}
        className="relative aspect-[4/3] overflow-hidden bg-space-800"
        aria-label={`View ${cert.title} certificate`}
      >
        <img
          src={thumb(cert)}
          alt={`${cert.title} certificate`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </button>
      <div className={`flex flex-1 flex-col ${small ? 'p-4' : 'p-6'}`}>
        <p className="text-xs font-medium text-accent">
          <span aria-hidden="true">{CATEGORY_ICON[cert.category]} </span>
          {cert.event}
        </p>
        <h4 className={`mt-1 font-semibold text-white ${small ? 'text-base' : 'text-lg'}`}>{cert.title}</h4>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">{cert.text}</p>
        {/* Date and venue, as printed on the certificate */}
        <ul className="mt-auto space-y-1.5 pt-4 text-xs text-slate-300">
          <li className="flex items-start gap-2">
            <svg viewBox="0 0 24 24" className="mt-px h-3.5 w-3.5 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5" />
            </svg>
            <span>{cert.date}</span>
          </li>
          <li className="flex items-start gap-2">
            <svg viewBox="0 0 24 24" className="mt-px h-3.5 w-3.5 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
            </svg>
            <span>{cert.venue}</span>
          </li>
        </ul>
      </div>
    </article>
  )
}

// Full-screen list of all certificates with Multimedia / Seminar / Sports tabs.
function AllCertificates({ onClose, onOpenImage }) {
  const [tab, setTab] = useState(tabs[0])
  const closeRef = useRef(null)
  const list = items.filter((c) => c.category === tab)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  // Rendered into <body> so it sits above the navbar.
  return createPortal(
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-space-950/95 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="All certificates">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-2xl font-bold text-white">Certificates</h3>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap gap-2" role="tablist">
          {tabs.map((t) => {
            const count = items.filter((c) => c.category === t).length
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  tab === t ? 'bg-white text-space-950' : 'bg-white/[0.06] text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span aria-hidden="true">{CATEGORY_ICON[t]} </span>
                {t}
                <span className={`ml-2 text-xs ${tab === t ? 'text-space-950/60' : 'text-slate-500'}`}>{count}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="tabpanel">
          {list.map((c, i) => (
            <CertCard key={c.id} cert={c} small onOpen={() => onOpenImage(list, i)} />
          ))}
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default function Certificates() {
  const [showAll, setShowAll] = useState(false)
  const [viewer, setViewer] = useState(null) // { list, index } for the full-size image carousel
  const top = featured.map((id) => items.find((c) => c.id === id))

  return (
    <div id="certificates" className="mt-24 scroll-mt-20">
      <div className="text-center">
        <h3 className="text-3xl font-bold text-white sm:text-4xl">Certificates</h3>
        <p className="mx-auto mt-3 max-w-2xl text-slate-400">Awards and recognitions from film festivals, seminars and sports.</p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {top.map((c, i) => (
          <CertCard key={c.id} cert={c} onOpen={() => setViewer({ list: top, index: i })} />
        ))}
      </div>

      <div className="mt-10 text-center">
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:border-accent hover:bg-accent/10"
        >
          View more
          <span className="text-slate-400">({items.length})</span>
          <span aria-hidden="true">&rarr;</span>
        </button>
      </div>

      {showAll && (
        <AllCertificates
          // While a certificate image is open on top, Esc should only close that image.
          onClose={() => !viewer && setShowAll(false)}
          onOpenImage={(list, index) => setViewer({ list, index })}
        />
      )}
      {viewer && (
        <Carousel
          title="Certificates"
          images={toImages(viewer.list)}
          startIndex={viewer.index}
          onClose={() => setViewer(null)}
        />
      )}
    </div>
  )
}

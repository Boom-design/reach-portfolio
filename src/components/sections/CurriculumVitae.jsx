import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { profile } from '../../data/profile'

const cv = profile.cv

function DownloadButton({ className = '' }) {
  return (
    <a
      href={cv.pdf}
      download="Reach-Santizo-CV.pdf"
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-space-950 transition hover:bg-accent ${className}`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
      </svg>
      Download CV (PDF)
    </a>
  )
}

function SideHeading({ children }) {
  return <h4 className="mt-7 mb-3 text-xs font-bold tracking-[0.14em] text-[#f3c14b] uppercase">{children}</h4>
}

function Dots({ items }) {
  return (
    <ul className="space-y-2 text-sm">
      {items.map((s) => (
        <li key={s} className="relative pl-4">
          <span className="absolute top-2 left-0 h-1.5 w-1.5 rounded-full bg-[#f3c14b]" />
          {s}
        </li>
      ))}
    </ul>
  )
}

function MainHeading({ children }) {
  return (
    <h4 className="mt-8 mb-4 border-b-2 border-[#f3c14b] pb-1.5 text-sm font-bold tracking-[0.14em] text-[#5c1218] uppercase">
      {children}
    </h4>
  )
}

// The full CV as a paper-style document, matching the downloadable PDF.
function Document() {
  return (
    <div className="grid overflow-hidden rounded-xl bg-white shadow-[0_30px_80px_rgba(0,0,0,0.6)] md:grid-cols-[17rem_1fr]">
      <aside className="bg-[#5c1218] px-6 py-8 text-[#f6e9e6]">
        <img src={cv.photo} alt={cv.name} className="mx-auto w-48 rounded-md border-[3px] border-[#f3c14b] md:w-full" />
        <SideHeading>Contact</SideHeading>
        <Dots items={[cv.contact.address, cv.contact.phone, cv.contact.email]} />
        <SideHeading>Personal Information</SideHeading>
        <dl className="grid grid-cols-[7rem_1fr] gap-x-2 gap-y-1.5 text-sm">
          {cv.personal.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-[#e6c9c4]">{k}</dt>
              <dd className="text-white">{v}</dd>
            </div>
          ))}
        </dl>
        <SideHeading>Technical Skills</SideHeading>
        <Dots items={cv.technicalSkills} />
        <SideHeading>Personal Skills</SideHeading>
        <Dots items={cv.personalSkills} />
      </aside>

      <div className="px-6 py-8 text-[#222] sm:px-10">
        <h3 className="text-3xl font-extrabold tracking-tight text-[#5c1218]">{cv.name}</h3>
        <p className="mt-1 font-semibold text-[#b0353a]">{cv.title}</p>

        <MainHeading>Objective</MainHeading>
        <p className="leading-relaxed">{cv.objective}</p>

        <MainHeading>Career Goal</MainHeading>
        <p className="leading-relaxed">{profile.about.careerGoal}</p>

        <MainHeading>Educational Background</MainHeading>
        <div className="space-y-5">
          {cv.education.map((e) => (
            <div key={e.level}>
              <p className="text-xs font-bold tracking-wider text-[#b0353a] uppercase">{e.level}</p>
              <p className="font-bold">{e.school}</p>
              <p className="text-sm text-gray-600">{e.address}</p>
              <p className="text-sm text-gray-600">{e.years}</p>
            </div>
          ))}
        </div>

        <MainHeading>Work Experience</MainHeading>
        <p>{cv.workExperience}</p>
      </div>
    </div>
  )
}

function Viewer({ onClose }) {
  const closeRef = useRef(null)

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
    <div
      className="fixed inset-0 z-[90] overflow-y-auto bg-space-950/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Curriculum vitae"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-bold text-white">Curriculum Vitae</h3>
          <div className="flex items-center gap-2">
            <DownloadButton />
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
        </div>
        <Document />
      </div>
    </div>,
    document.body,
  )
}

// Card for the About section: photo, name, objective preview, "View more" and download.
export default function CurriculumVitae() {
  const [open, setOpen] = useState(false)

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur">
      <h3 className="flex items-center gap-3 text-lg font-semibold text-white">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-xl" aria-hidden="true">
          📄
        </span>
        Curriculum Vitae
      </h3>
      <div className="mt-4 flex items-center gap-4">
        <img src={cv.photo} alt="" className="h-20 w-20 shrink-0 rounded-xl border-2 border-accent-2/70 object-cover object-top" />
        <div className="min-w-0">
          <p className="font-semibold text-white">{cv.name}</p>
          <p className="text-sm text-accent">{cv.title}</p>
          <p className="mt-1 line-clamp-2 text-sm text-slate-400">{cv.objective}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-accent hover:bg-accent/10"
        >
          View more
          <span aria-hidden="true">&rarr;</span>
        </button>
        <DownloadButton className="flex-1" />
      </div>
      {open && <Viewer onClose={() => setOpen(false)} />}
    </div>
  )
}

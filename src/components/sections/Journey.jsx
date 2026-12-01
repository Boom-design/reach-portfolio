import { useEffect, useRef, useState } from 'react'
import { profile } from '../../data/profile'
import Section from './Section'

// Circle on the timeline. Finished years draw a check mark once reached; the current year pulses.
function Dot({ reached, current }) {
  if (current) {
    return (
      <span className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-accent bg-space-950">
        <span className="journey-pulse absolute inset-0 rounded-full border-2 border-accent" />
        <span className="h-3 w-3 rounded-full bg-accent shadow-[0_0_12px_rgba(255,107,107,0.9)]" />
      </span>
    )
  }
  return (
    <span
      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all duration-500 ${
        reached ? 'scale-100 border-accent bg-accent shadow-[0_0_16px_rgba(255,107,107,0.6)]' : 'scale-90 border-white/20 bg-space-950'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#0a0405" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7.5" className={`journey-check ${reached ? 'is-drawn' : ''}`} />
      </svg>
    </span>
  )
}

function Card({ step, left, reached }) {
  return (
    <div
      className={`rounded-2xl border bg-white/[0.03] p-6 backdrop-blur transition-all duration-700 ${
        step.current ? 'border-accent/40 shadow-[0_0_40px_rgba(255,107,107,0.12)]' : 'border-white/10'
      } ${reached ? 'translate-x-0 opacity-100' : `opacity-0 ${left ? 'md:-translate-x-8' : 'md:translate-x-8'} translate-y-4 md:translate-y-0`}`}
    >
      <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-accent">
        {step.period}
        {step.current && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs">Current</span>}
      </p>
      <h3 className="mt-1 text-xl font-semibold text-white">{step.title}</h3>
      <p className="mt-3 leading-relaxed text-slate-300">{step.text}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {step.tags.map((tag) => (
          <li key={tag} className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
            {tag}
          </li>
        ))}
      </ul>
      {step.next && (
        <p className="mt-4 flex items-center gap-2 rounded-xl border border-dashed border-accent/30 px-3 py-2 text-sm text-slate-200">
          <span aria-hidden="true">🚀</span>
          {step.next}
        </p>
      )}
    </div>
  )
}

// Centered timeline: cards alternate left and right (stacked on one side on mobile).
// As you scroll, the line fills in and each finished year gets its check mark.
export default function Journey() {
  const steps = profile.journey
  const listRef = useRef(null)
  const fillRef = useRef(null)
  const itemRefs = useRef([])
  const [reached, setReached] = useState(() => steps.map(() => false))

  // Mark a year as reached once its circle scrolls past 60% of the screen height.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          const i = Number(e.target.dataset.index)
          setReached((r) => (r[i] ? r : r.map((v, j) => (j === i ? true : v))))
        }),
      { rootMargin: '0px 0px -40% 0px' },
    )
    itemRefs.current.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  // Fill the line from the top down to the same 60% mark.
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const list = listRef.current
      const fill = fillRef.current
      if (!list || !fill) return
      const rect = list.getBoundingClientRect()
      const progress = (window.innerHeight * 0.6 - rect.top) / rect.height
      fill.style.transform = `scaleY(${Math.min(1, Math.max(0, progress))})`
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <Section id="journey" eyebrow="Academic Journey" title="My Academic Journey">
      <ol ref={listRef} className="relative mx-auto max-w-5xl">
        {/* Timeline line: grey track plus an accent fill that grows as you scroll */}
        <span className="absolute top-0 bottom-0 left-[1.125rem] w-0.5 -translate-x-1/2 bg-white/10 md:left-1/2" aria-hidden="true" />
        <span
          ref={fillRef}
          className="absolute top-0 bottom-0 left-[1.125rem] w-0.5 origin-top -translate-x-1/2 scale-y-0 bg-gradient-to-b from-accent to-accent-2 md:left-1/2"
          aria-hidden="true"
        />

        {steps.map((step, i) => {
          const left = i % 2 === 0
          return (
            <li
              key={step.period}
              ref={(el) => (itemRefs.current[i] = el)}
              data-index={i}
              className="relative grid grid-cols-[2.25rem_1fr] gap-x-5 pb-12 last:pb-0 md:grid-cols-[1fr_2.25rem_1fr] md:gap-x-10"
            >
              <div className="col-start-1 row-start-1 pt-5 md:col-start-2">
                <Dot reached={reached[i]} current={step.current} />
              </div>
              <div className={`col-start-2 row-start-1 ${left ? 'md:col-start-1' : 'md:col-start-3'}`}>
                <Card step={step} left={left} reached={reached[i]} />
              </div>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}

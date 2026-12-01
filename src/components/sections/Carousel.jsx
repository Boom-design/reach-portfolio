import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// Full-screen image carousel. Next/previous with the arrow buttons, keyboard arrows or a swipe;
// thumbnails jump straight to an image. Esc or the close button closes it.
export default function Carousel({ title, images, startIndex = 0, onClose }) {
  const [index, setIndex] = useState(startIndex)
  const closeRef = useRef(null)
  const thumbsRef = useRef(null)
  const swipe = useRef(null)
  const count = images.length

  const go = useCallback((delta) => setIndex((i) => (i + delta + count) % count), [count])

  // Keyboard controls, lock page scroll while open, and focus the close button for keyboard users.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
    }
  }, [go, onClose])

  // Keep the active thumbnail in view.
  useEffect(() => {
    thumbsRef.current?.children[index]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [index])

  const current = images[index]

  // Rendered into <body> so it always sits above the navbar, whatever section opened it.
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-space-950/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} screenshots`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="truncate font-semibold text-white">{title}</p>
          <p className="truncate text-sm text-slate-400">
            {current.caption} · {index + 1} / {count}
          </p>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          aria-label="Close"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {/* Main image with arrows; swipe left/right on touch screens */}
      <div
        className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-4 sm:px-20"
        onPointerDown={(e) => (swipe.current = e.clientX)}
        onPointerUp={(e) => {
          if (swipe.current === null) return
          const dx = e.clientX - swipe.current
          swipe.current = null
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        }}
      >
        <img
          key={current.src}
          src={current.src}
          alt={`${title} — ${current.caption}`}
          className="carousel-fade max-h-full max-w-full rounded-lg object-contain shadow-[0_20px_60px_rgba(0,0,0,0.5)] select-none"
          draggable={false}
        />
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/25 sm:left-5"
              aria-label="Previous image"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/25 sm:right-5"
              aria-label="Next image"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}
        {/* Preload the neighbours so next/previous feel instant */}
        <link rel="preload" as="image" href={images[(index + 1) % count].src} />
        <link rel="preload" as="image" href={images[(index - 1 + count) % count].src} />
      </div>

      {/* Thumbnails */}
      <div ref={thumbsRef} className="flex gap-2 overflow-x-auto px-4 py-4 sm:justify-center sm:px-6">
        {images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            onClick={() => setIndex(i)}
            className={`h-14 w-24 shrink-0 overflow-hidden rounded-md border-2 transition ${
              i === index ? 'border-accent opacity-100' : 'border-transparent opacity-50 hover:opacity-90'
            }`}
            aria-label={`Show ${img.caption}`}
            aria-current={i === index ? 'true' : undefined}
          >
            <img src={img.thumb} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
          </button>
        ))}
      </div>
    </div>,
    document.body,
  )
}

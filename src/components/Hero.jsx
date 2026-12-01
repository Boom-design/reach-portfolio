import { lazy, Suspense } from 'react'
import { profile } from '../data/profile'
import { useMediaQuery } from '../hooks/useMediaQuery'
import HeroBackground from './HeroBackground'
import Typewriter from './Typewriter'

// The 3D scene is split into its own chunk and loaded after the page shell renders.
const Scene = lazy(() => import('./three/Scene.jsx'))

function Loader() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex items-center gap-3 text-sm text-slate-400">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-600 border-t-accent" />
        Loading 3D scene...
      </div>
    </div>
  )
}

export default function Hero() {
  const isMobile = useMediaQuery('(max-width: 767px)')
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  return (
    <section
      id="home"
      className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-space-950"
    >
      <HeroBackground isMobile={isMobile} reducedMotion={reducedMotion} />

      <div className="absolute inset-0">
        <Suspense fallback={<Loader />}>
          <Scene isMobile={isMobile} reducedMotion={reducedMotion} />
        </Suspense>
      </div>

      {/* Bottom fade: keeps the text readable on mobile and blends the hero into the next section */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-space-950 via-space-950/70 to-transparent md:h-28 md:via-space-950/40" />

      {/* Overlay text. The wrapper ignores the pointer so the card stays draggable behind it. */}
      <div className="pointer-events-none absolute inset-0 flex items-end md:items-center">
        <div className="mx-auto w-full max-w-6xl px-6 pb-12 md:pb-0">
          <div className="pointer-events-auto max-w-xl text-center [text-shadow:0_2px_18px_rgba(20,2,4,0.75)] md:w-1/2 md:text-left">
            <p className="mb-3 text-sm font-medium tracking-[0.3em] text-accent uppercase">{profile.role}</p>
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Hello, I'm{' '}
              <span className="bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-transparent [text-shadow:none] drop-shadow-[0_2px_12px_rgba(20,2,4,0.8)]">
                {profile.name}
              </span>
            </h1>
            <p className="mt-4 min-h-[1.75em] text-xl font-semibold text-slate-200 sm:text-2xl">
              I am a{' '}
              <span className="text-accent">
                <Typewriter words={profile.typing} reducedMotion={reducedMotion} />
              </span>
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <a
                href="#projects"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-space-950 shadow-[0_0_30px_rgba(255,107,107,0.35)] transition hover:bg-accent"
              >
                View Projects
              </a>
              <a
                href="#contact"
                className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/50"
              >
                Contact
              </a>
            </div>
            <p className="mt-6 hidden text-xs text-slate-300 md:block">Tip: grab the ID and give it a swing.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

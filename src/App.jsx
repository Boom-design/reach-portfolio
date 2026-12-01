import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/sections/About'
import Skills from './components/sections/Skills'
import Journey from './components/sections/Journey'
import Systems from './components/sections/Systems'
import Projects from './components/sections/Projects'
import Contact from './components/sections/Contact'
import Chatbot from './components/Chatbot'
import Embers from './components/Embers'
import { profile } from './data/profile'
import { useMediaQuery } from './hooks/useMediaQuery'

const year = new Date().getFullYear()

export default function App() {
  const isMobile = useMediaQuery('(max-width: 767px)')
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  return (
    <>
      <Navbar />
      <Hero />
      {/* isolate: keeps the ember canvas (z -10) behind the sections but above this background */}
      <main className="space-bg relative isolate">
        <Embers reducedMotion={reducedMotion} isMobile={isMobile} />
        <About />
        <Skills />
        <Journey />
        <Systems />
        <Projects />
        <Contact />
        <footer className="border-t border-white/5 px-6 py-10">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center text-sm text-slate-500">
            <p>
              &copy; {year} {profile.name}
            </p>
            <a
              href="#home"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-medium text-slate-200 transition hover:border-accent hover:text-white"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
              Back to top
            </a>
          </div>
        </footer>
      </main>
      <Chatbot />
    </>
  )
}

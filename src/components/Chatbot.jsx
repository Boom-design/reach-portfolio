import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/profile'

// Rule-based chatbot: no AI, it matches keywords in the question to prepared answers
// built from profile.js, so the answers stay in sync with the rest of the site.

const list = (items) => items.map((s) => `• ${s}`).join('\n')

const RULES = [
  {
    keys: ['hi', 'hello', 'hey', 'kumusta', 'musta', 'good morning', 'good evening', 'yo'],
    answer: () => ({
      text: `Hi! 👋 I'm Reach's assistant. Ask me about his skills, systems, films, certificates, or how to contact him.`,
    }),
  },
  {
    keys: ['skill', 'skills', 'tech', 'stack', 'good at', 'know', 'vibe', 'code', 'coding'],
    answer: () => ({
      text: `${profile.skills.howICode.heading} ⚡\n\nTechnical skills:\n${list(profile.skills.technical.map((s) => s.title))}\n\nSoft skills:\n${list(
        profile.skills.soft.map((s) => s.title),
      )}`,
      links: [{ label: 'See Skills', href: '#skills' }],
    }),
  },
  {
    keys: ['school', 'study', 'studies', 'education', 'college', 'course', 'year', 'bsit', 'student', 'spc', 'ojt'],
    answer: () => ({
      text: `${profile.about.education.degree} at Southern de Oro Philippines College (SPC). He is currently in his 4th year: Capstone, App Development, Technopreneurship and AI, with OJT next semester. 🎓`,
      links: [{ label: 'Academic Journey', href: '#journey' }],
    }),
  },
  {
    keys: ['system', 'systems', 'capstone', 'peso', 'farmvest', 'parcel', 'grand affairs', 'laravel', 'iot', 'built', 'website', 'app'],
    answer: () => ({
      text: `Systems he has built:\n${list(profile.systems.map((s) => `${s.title} (${s.subject})`))}\n\nThe PESO CDO capstone is live online! 🚀`,
      links: [
        { label: 'Visit pesocdo.online', href: 'https://pesocdo.online', external: true },
        { label: 'See Systems', href: '#systems' },
      ],
    }),
  },
  // Before the films rule, so "favorite movie" wins the tie on the word "movie".
  {
    keys: ['favorite movie', 'favourite movie', 'deadpool', 'marvel', 'fave'],
    answer: () => ({
      text: `🍿 His favorite movie is ${profile.about.favoriteMovie.title}! ${profile.about.favoriteMovie.text}\n\nTip: hover over his photo in the About section. 😉`,
      links: [{ label: 'Go to About', href: '#about' }],
    }),
  },
  {
    keys: ['film', 'films', 'movie', 'replaying', 'trailer', 'short film', 'likod', 'ngiti', 'multimedia', 'project', 'projects', 'cinematography'],
    answer: () => ({
      text: `🎬 Replaying You — a psychological short film that won Best Film (Grand Winner) at SineMulat Film Fest 2026. You can watch the trailer.\n\n🎬 Sa Likod ng Ngiti — a trailer about the hidden story behind a smile.`,
      links: [
        { label: 'Watch Replaying You', href: '#replaying-you' },
        { label: 'Watch Sa Likod ng Ngiti', href: '#sa-likod-ng-ngiti' },
      ],
    }),
  },
  {
    keys: ['certificate', 'certificates', 'award', 'awards', 'champion', 'won', 'win', 'achievement', 'seminar', 'badminton'],
    answer: () => {
      const count = (cat) => profile.certificates.items.filter((c) => c.category === cat).length
      return {
        text: `🏆 ${profile.certificates.items.length} certificates:\n• ${count('Multimedia')} film awards (incl. Best Film — Grand Winner)\n• ${count('Seminar')} IT Assembly seminars\n• ${count('Sports')} badminton championships 🏸`,
        links: [{ label: 'See Certificates', href: '#certificates' }],
      }
    },
  },
  {
    keys: ['logo', 'horse', 'brand', 'branding', 'wings'],
    answer: () => {
      const logo = profile.projects.find((p) => p.title === 'Personal Logo')
      return { text: `${logo.text}\n\n${list(logo.points.map((p) => `${p.emoji} ${p.text}`))}` }
    },
  },
  {
    keys: ['goal', 'goals', 'prompt', 'engineer', 'future', 'career', 'dream', 'plan'],
    answer: () => ({ text: `🎯 ${profile.about.careerGoal}` }),
  },
  {
    keys: ['hobby', 'hobbies', 'interest', 'interests', 'passion', 'passions', 'gaming', 'game', 'pc', 'fun'],
    answer: () => ({ text: `Passions & interests:\n${list(profile.about.passions.map((p) => `${p.emoji} ${p.label}`))}` }),
  },
  {
    keys: ['contact', 'email', 'gmail', 'mail', 'reach out', 'hire', 'message', 'facebook', 'github', 'instagram', 'social', 'ig', 'fb'],
    answer: () => ({
      text: `You can reach him here: 📬\n• ${profile.email}`,
      links: [
        { label: 'Send an email', href: `mailto:${profile.email}`, external: true },
        { label: 'Facebook', href: profile.links.facebook, external: true },
        { label: 'GitHub', href: profile.links.github, external: true },
        { label: 'Instagram', href: profile.links.instagram, external: true },
      ],
    }),
  },
  // Kept after the specific topics: on a tie the earlier rule wins, so "tell me about the capstone"
  // or "how can I reach you" get the specific answer, not this general intro.
  {
    keys: ['who', 'about', 'yourself', 'introduce', 'reach', 'santizo'],
    answer: () => ({
      text: `${profile.about.whoAmI}\n\nHe is currently studying at Southern de Oro Philippines College (SPC). 🎓`,
    }),
  },
  {
    keys: ['thank', 'thanks', 'salamat', 'ty'],
    answer: () => ({ text: `You're welcome! 😊 Anything else you'd like to know?` }),
  },
]

const SUGGESTIONS = ['Who is Reach?', 'Skills', 'Systems', 'Films', 'Certificates', 'Contact']

// Pick the rule with the most keyword matches. Short keys must match a whole word.
function reply(question) {
  const q = ` ${question.toLowerCase().replace(/[^a-z0-9\s]/g, ' ')} `
  let best = null
  let bestScore = 0
  for (const rule of RULES) {
    const score = rule.keys.reduce((n, k) => n + (k.length <= 3 ? q.includes(` ${k} `) : q.includes(k)), 0)
    if (score > bestScore) {
      best = rule
      bestScore = score
    }
  }
  return best
    ? best.answer()
    : { text: `Sorry, I didn't get that. 😅 Try asking about his skills, systems, films, certificates, or contact info.` }
}

export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    { from: 'bot', text: `Hi! 👋 I'm Reach's assistant. What would you like to know?` },
  ])
  const listRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, open])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  const ask = (text) => {
    const q = text.trim()
    if (!q) return
    setMessages((m) => [...m, { from: 'user', text: q }, { from: 'bot', ...reply(q) }])
    setInput('')
  }

  return (
    <div className="fixed right-4 bottom-4 z-[80] flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <div
          className="chat-pop flex h-[min(520px,calc(100svh-7rem))] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-white/10 bg-space-900/95 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-md"
          role="dialog"
          aria-label="Chat with Reach's assistant"
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-white/10 bg-gradient-to-r from-accent/20 to-accent-2/20 px-4 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg" aria-hidden="true">
              🤖
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-white">Reach's Assistant</p>
              <p className="flex items-center gap-1.5 text-xs text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Online
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Close chat"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    m.from === 'user' ? 'rounded-br-md bg-accent text-space-950' : 'rounded-bl-md bg-white/[0.07] text-slate-200'
                  }`}
                >
                  {m.text}
                  {m.links && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {m.links.map((l) => (
                        <a
                          key={l.href}
                          href={l.href}
                          target={l.external && !l.href.startsWith('mailto:') ? '_blank' : undefined}
                          rel="noreferrer"
                          onClick={() => !l.external && setOpen(false)}
                          className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-accent hover:bg-white/20"
                        >
                          {l.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Quick questions */}
          <div className="flex flex-wrap gap-1.5 px-4 pb-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => ask(s)}
                className="shrink-0 rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300 hover:border-accent hover:text-white"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            className="flex gap-2 border-t border-white/10 p-3"
            onSubmit={(e) => {
              e.preventDefault()
              ask(input)
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask something..."
              className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-white placeholder:text-slate-500 focus:border-accent focus:outline-none"
              aria-label="Your question"
            />
            <button
              type="submit"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-space-950 transition hover:bg-white"
              aria-label="Send"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </form>
        </div>
      )}

      {/* Floating button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-space-950 shadow-[0_10px_30px_rgba(255,107,107,0.45)] transition hover:scale-105"
        aria-label={open ? 'Close chat' : 'Open chat'}
        aria-expanded={open}
      >
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
            <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth="3" />
          </svg>
        )}
      </button>
    </div>
  )
}

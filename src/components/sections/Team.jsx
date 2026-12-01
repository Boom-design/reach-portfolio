import { useState } from 'react'

const initials = (name) =>
  name
    .split(' ')
    .filter((w) => w.length > 2 || w === name.split(' ')[0])
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

// Who made it: initials avatar, full name and optional role. A team of one shows as a solo project.
// `me: true` highlights you. With `limit`, only that many show until "View all" is pressed;
// `oneColumn` lists one name per row (for narrow cards).
export default function Team({ members, limit = Infinity, oneColumn = false }) {
  const [expanded, setExpanded] = useState(false)
  const solo = members.length === 1
  const hidden = members.length - limit
  const shown = expanded || hidden <= 0 ? members : members.slice(0, limit)

  return (
    <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <p className="text-xs font-medium tracking-widest text-slate-500 uppercase">
        {solo ? 'Solo project' : 'Team'}
      </p>
      <ul className={`mt-3 grid gap-3 ${solo || oneColumn ? '' : 'sm:grid-cols-2'}`}>
        {shown.map((m) => (
          <li key={m.name} className="flex items-center gap-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                m.me ? 'bg-gradient-to-br from-accent to-accent-2 text-space-950' : 'bg-white/10 text-slate-200'
              }`}
              aria-hidden="true"
            >
              {initials(m.name)}
            </span>
            <span className="min-w-0">
              <span className={`block text-sm font-medium break-words ${m.me ? 'text-white' : 'text-slate-200'}`}>{m.name}</span>
              {m.role && <span className={`block text-xs ${m.me ? 'text-accent' : 'text-slate-400'}`}>{m.role}</span>}
            </span>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="mt-4 w-full rounded-full border border-white/10 py-2 text-xs font-semibold text-slate-200 transition hover:border-accent hover:text-white"
        >
          {expanded ? 'Show less' : `View all ${members.length} members`}
        </button>
      )}
    </div>
  )
}

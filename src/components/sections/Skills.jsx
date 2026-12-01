import { profile } from '../../data/profile'
import Section from './Section'

function Icon({ children, large }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-xl bg-accent/10 ${large ? 'h-14 w-14 text-3xl' : 'h-11 w-11 text-xl'}`}
      aria-hidden="true"
    >
      {children}
    </span>
  )
}

function SubHeading({ children }) {
  return <h3 className="mb-6 text-center text-xl font-semibold text-white">{children}</h3>
}

export default function Skills() {
  const { howICode, technical, soft } = profile.skills

  return (
    <Section id="skills" eyebrow="Skills" title="My Skills">
      {/* How I Code: highlighted card with a gradient border */}
      <div className="rounded-2xl bg-gradient-to-r from-accent/60 via-accent-2/50 to-accent/20 p-px">
        <div className="flex flex-col gap-5 rounded-2xl bg-space-900/95 p-6 sm:flex-row sm:items-center sm:p-8">
          <Icon large>⚡</Icon>
          <div>
            <p className="text-sm font-medium tracking-[0.2em] text-accent uppercase">{howICode.title}</p>
            <p className="mt-1 text-2xl font-bold text-white">{howICode.heading}</p>
            <p className="mt-2 max-w-2xl leading-relaxed text-slate-300">{howICode.text}</p>
          </div>
        </div>
      </div>

      {/* Technical skills */}
      <div className="mt-14">
        <SubHeading>Technical Skills</SubHeading>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {technical.map((s) => (
            <div
              key={s.title}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-1 hover:border-accent/40"
            >
              <Icon>{s.icon}</Icon>
              <h4 className="mt-4 font-semibold text-white">{s.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Soft skills, each backed by an achievement */}
      <div className="mt-14">
        <SubHeading>Soft Skills</SubHeading>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {soft.map((s) => (
            <div
              key={s.title}
              className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-1 hover:border-accent/40"
            >
              <div className="flex items-center gap-3">
                <Icon>{s.icon}</Icon>
                <h4 className="font-semibold text-white">{s.title}</h4>
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-400">{s.text}</p>
              <p className="mt-5 flex items-start gap-2 rounded-xl border border-accent/20 bg-accent/[0.06] px-3 py-2.5 text-sm text-slate-200">
                <span aria-hidden="true">{s.proofIcon}</span>
                <span>{s.proof}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}

import { profile } from '../../data/profile'
import CurriculumVitae from './CurriculumVitae'
import RevealPhoto from './RevealPhoto'
import Section from './Section'

function Card({ emoji, title, children }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur">
      <h3 className="flex items-center gap-3 text-lg font-semibold text-white">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-xl" aria-hidden="true">
          {emoji}
        </span>
        {title}
      </h3>
      <div className="mt-4 leading-relaxed text-slate-300">{children}</div>
    </div>
  )
}

export default function About() {
  const { whoAmI, education, careerGoal, favoriteMovie, passions } = profile.about

  return (
    <Section id="about" eyebrow="About" title="A little about me">
      <div className="grid items-start gap-12 md:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <Card emoji="🧑‍💻" title="Who I Am">
            <p>{whoAmI}</p>
          </Card>

          <Card emoji="🎓" title="Educational Background">
            <p className="font-medium text-white">{education.degree}</p>
            <p className="mt-1 text-slate-400">{education.detail}</p>
          </Card>

          <Card emoji="🎯" title="Career Goal">
            <p>{careerGoal}</p>
          </Card>

          <Card emoji="🍿" title="Favorite Movie">
            <p className="text-xl font-bold text-accent">{favoriteMovie.title}</p>
            <p className="mt-1">{favoriteMovie.text}</p>
            <p className="mt-3 text-sm text-slate-500 italic">{favoriteMovie.hint}</p>
          </Card>

          <Card emoji="✨" title="Passions & Interests">
            <ul className="flex flex-wrap gap-2">
              {passions.map(({ label, emoji }) => (
                <li
                  key={label}
                  className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-slate-200"
                >
                  <span aria-hidden="true">{emoji}</span>
                  {label}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-8 md:sticky md:top-24">
          <RevealPhoto src={profile.aboutPhoto} hoverSrc={profile.aboutHoverPhoto} alt={profile.name} />
          <CurriculumVitae />
        </div>
      </div>
    </Section>
  )
}

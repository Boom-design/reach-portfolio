import { profile } from '../../data/profile'
import { FacebookIcon, GithubIcon, GmailIcon, InstagramIcon } from '../BrandIcons'
import Section from './Section'

export default function Contact() {
  const links = [
    { label: 'Gmail', value: profile.email, href: `mailto:${profile.email}`, Icon: GmailIcon, glow: 'hover:border-[#EA4335]/50' },
    {
      label: 'Facebook',
      value: profile.links.facebook.replace(/^https?:\/\/(www\.)?/, ''),
      href: profile.links.facebook,
      Icon: FacebookIcon,
      glow: 'hover:border-[#1877F2]/60',
    },
    {
      label: 'GitHub',
      value: profile.links.github.replace(/^https?:\/\//, ''),
      href: profile.links.github,
      Icon: GithubIcon,
      glow: 'hover:border-white/40',
    },
    {
      label: 'Instagram',
      value: profile.links.instagram.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
      href: profile.links.instagram,
      Icon: InstagramIcon,
      glow: 'hover:border-[#D62976]/60',
    },
  ]

  return (
    <Section id="contact" eyebrow="Contact" title="Let's work together">
      <p className="mx-auto max-w-xl text-center text-lg text-slate-300">
        Have a project in mind or just want to say hi? My inbox is always open.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {links.map(({ label, value, href, Icon, glow }) => (
          <a
            key={label}
            href={href}
            target={href.startsWith('mailto:') ? undefined : '_blank'}
            rel="noreferrer"
            className={`group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:-translate-y-1 hover:bg-white/[0.06] ${glow}`}
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] transition group-hover:scale-110">
              <Icon />
            </span>
            <span className="min-w-0">
              <span className="block text-xs tracking-widest text-slate-500 uppercase">{label}</span>
              <span className="mt-1 block truncate font-medium text-white">{value}</span>
            </span>
          </a>
        ))}
      </div>
    </Section>
  )
}

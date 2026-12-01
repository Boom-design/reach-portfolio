export default function Section({ id, eyebrow, title, center = true, children }) {
  return (
    <section id={id} className="scroll-mt-16 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className={center ? 'text-center' : undefined}>
          <p className="text-sm font-medium tracking-[0.3em] text-accent uppercase">{eyebrow}</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h2>
        </div>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  )
}

import Link from 'next/link'

const stats = [
  { val: '40+', label: 'Client projects delivered' },
  { val: '3',   label: 'Products in production' },
  { val: '15+', label: 'Team members' },
  { val: '99%', label: 'Uptime across deployments' },
]

export default function AboutSection() {
  return (
    <section
      aria-labelledby="about-section-heading"
      data-testid="about-section"
      className="section-padding bg-white"
    >
      <div className="container-max">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

          {/* Left: stat tiles */}
          <div className="grid grid-cols-2 gap-4">
            {stats.map(({ val, label }) => (
              <div
                key={label}
                className="bg-warm rounded-2xl border border-border p-6"
              >
                <p className="font-display font-bold text-primary text-3xl sm:text-4xl mb-1">
                  {val}
                </p>
                <p className="font-body text-slate2 text-sm leading-snug">{label}</p>
              </div>
            ))}
          </div>

          {/* Right: text + CTAs */}
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary font-body mb-4">
              About
            </p>
            <h2
              id="about-section-heading"
              className="font-display font-bold text-navy text-3xl sm:text-4xl lg:text-5xl leading-tight mb-6"
            >
              Building more than software
            </h2>
            <p className="font-body text-lg text-slate2 leading-relaxed mb-8">
              Rocket.io is a software company focused on practical digital products, responsible
              engineering and meaningful opportunities for emerging technology talent. We work with
              organisations, build products of our own and help new developers gain experience
              through supervised real-world work.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 bg-navy hover:bg-navy/90 text-white font-semibold font-body px-6 py-3 rounded-lg transition-colors"
              >
                About Rocket.io
              </Link>
              <Link
                href="/about#team"
                className="inline-flex items-center gap-2 border-2 border-navy text-navy hover:bg-navy hover:text-white font-semibold font-body px-6 py-3 rounded-lg transition-colors"
              >
                Meet the Team
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

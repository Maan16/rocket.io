import Link from 'next/link'
import { Code2, Brain, Palette, ShieldCheck } from 'lucide-react'

export default function HomeServices() {
  return (
    <section
      aria-labelledby="services-heading"
      data-testid="services-section"
      className="section-padding bg-white"
    >
      <div className="container-max">
        <div className="mb-12">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary font-body mb-3">
            What we do
          </p>
          <h2
            id="services-heading"
            className="font-display font-bold text-navy text-3xl sm:text-4xl lg:text-5xl leading-tight mb-4"
          >
            Our services
          </h2>
          <p className="font-body text-slate2 text-lg leading-relaxed max-w-2xl">
            From early product decisions to development, testing and launch, Rocket.io helps
            organisations turn ideas and operational challenges into reliable software.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

          {/* Custom Software — wide card with code panel */}
          <div
            data-testid="service-card-custom-software"
            className="sm:col-span-2 bg-navy rounded-2xl p-7 md:p-9 flex flex-col md:flex-row items-start gap-8 overflow-hidden relative"
          >
            <div
              className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-10 pointer-events-none"
              style={{ background: 'radial-gradient(circle, #F97316 0%, transparent 70%)' }}
              aria-hidden="true"
            />
            <div className="flex-1 relative z-10">
              <div className="w-11 h-11 bg-primary/20 rounded-xl flex items-center justify-center mb-5">
                <Code2 size={22} className="text-primary" aria-hidden="true" />
              </div>
              <h3 className="font-display font-bold text-white text-xl mb-3 leading-snug">
                Custom Software Development
              </h3>
              <p className="font-body text-slate-400 text-sm leading-relaxed max-w-sm">
                Scalable web applications, internal tools and platforms built around how your
                business actually works.
              </p>
            </div>
            {/* Code panel mockup */}
            <div className="relative z-10 w-full md:w-64 shrink-0 bg-[#0a0f1e] rounded-xl border border-white/10 p-4 font-mono text-xs leading-relaxed" aria-hidden="true">
              <div className="flex gap-1.5 mb-3">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
              </div>
              <p className="text-slate-500"><span className="text-blue-400">import</span> <span className="text-white">&#123; api &#125;</span> <span className="text-blue-400">from</span> <span className="text-green-400">&apos;@rocket/core&apos;</span></p>
              <p className="text-slate-500 mt-1"><span className="text-purple-400">export async function</span> <span className="text-yellow-300">handler</span><span className="text-white">(req) &#123;</span></p>
              <p className="text-slate-500 mt-0.5 pl-4"><span className="text-blue-400">const</span> <span className="text-white">data</span> <span className="text-blue-400">=</span> <span className="text-blue-400">await</span> <span className="text-white">api.fetch(req)</span></p>
              <p className="text-slate-500 mt-0.5 pl-4"><span className="text-blue-400">return</span> <span className="text-white">&#123; status:</span> <span className="text-green-400">200</span><span className="text-white">, data &#125;</span></p>
              <p className="text-slate-500 mt-0.5"><span className="text-white">&#125;</span></p>
              <p className="text-green-400 mt-2 flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                Build succeeded — 1.4s
              </p>
            </div>
          </div>

          {/* AI and Automation */}
          <div
            data-testid="service-card-ai-automation"
            className="bg-warm rounded-2xl border border-border p-7 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
          >
            <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center mb-5">
              <Brain size={22} className="text-primary" aria-hidden="true" />
            </div>
            <h3 className="font-display font-bold text-navy text-lg mb-3 leading-snug">
              AI and Automation
            </h3>
            <p className="font-body text-slate2 text-sm leading-relaxed">
              Intelligent workflows, smart features and data-driven automation that your team will
              use every day.
            </p>
          </div>

          {/* Product Design */}
          <div
            data-testid="service-card-product-design"
            className="bg-warm rounded-2xl border border-border p-7 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
          >
            <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center mb-5">
              <Palette size={22} className="text-primary" aria-hidden="true" />
            </div>
            <h3 className="font-display font-bold text-navy text-lg mb-3 leading-snug">
              Product Design and Engineering
            </h3>
            <p className="font-body text-slate2 text-sm leading-relaxed">
              Strategy, UX design and engineering working together from first idea to launched
              product.
            </p>
          </div>

          {/* Quality Engineering — wide card with metrics */}
          <div
            data-testid="service-card-quality-engineering"
            className="sm:col-span-2 bg-warm rounded-2xl border border-border p-7 md:p-9 flex flex-col md:flex-row items-start gap-8"
          >
            <div className="flex-1">
              <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center mb-5">
                <ShieldCheck size={22} className="text-primary" aria-hidden="true" />
              </div>
              <h3 className="font-display font-bold text-navy text-xl mb-3 leading-snug">
                Quality Engineering
              </h3>
              <p className="font-body text-slate2 text-sm leading-relaxed max-w-sm">
                Comprehensive testing strategies — automated, accessible and built into your
                development process from day one.
              </p>
            </div>
            {/* Metrics mockup */}
            <div className="w-full md:w-64 shrink-0 grid grid-cols-2 gap-3" aria-hidden="true">
              {[
                { label: 'Test coverage', val: '94%', color: 'text-green-600', bg: 'bg-green-50' },
                { label: 'Bugs caught', val: '218', color: 'text-primary', bg: 'bg-primary/5' },
                { label: 'Avg CI time', val: '1m 12s', color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: 'Zero regressions', val: '✓', color: 'text-green-600', bg: 'bg-green-50' },
              ].map(({ label, val, color, bg }) => (
                <div key={label} className={`${bg} rounded-xl p-3.5`}>
                  <p className={`text-lg font-bold font-display ${color}`}>{val}</p>
                  <p className="text-xs text-slate2 font-body mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        <div className="mt-10">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-primary font-semibold font-body hover:underline"
          >
            Explore All Services →
          </Link>
        </div>
      </div>
    </section>
  )
}

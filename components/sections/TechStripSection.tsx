const technologies = [
  { name: 'React',        abbr: '⚛',   bg: 'bg-blue-50',   text: 'text-blue-600' },
  { name: 'Next.js',      abbr: 'N',    bg: 'bg-gray-100',  text: 'text-gray-800' },
  { name: 'TypeScript',   abbr: 'TS',   bg: 'bg-blue-50',   text: 'text-blue-700' },
  { name: 'Node.js',      abbr: 'Njs',  bg: 'bg-green-50',  text: 'text-green-700' },
  { name: 'Python',       abbr: 'Py',   bg: 'bg-yellow-50', text: 'text-yellow-700' },
  { name: 'Tailwind CSS', abbr: 'TW',   bg: 'bg-teal-50',   text: 'text-teal-700' },
  { name: 'PostgreSQL',   abbr: 'PG',   bg: 'bg-blue-50',   text: 'text-blue-800' },
  { name: 'AWS',          abbr: 'AWS',  bg: 'bg-orange-50', text: 'text-orange-700' },
  { name: 'Docker',       abbr: '🐳',   bg: 'bg-sky-50',    text: 'text-sky-700' },
  { name: 'GitHub',       abbr: 'GH',   bg: 'bg-gray-100',  text: 'text-gray-700' },
]

export default function TechStripSection() {
  return (
    <div
      data-testid="tech-strip-section"
      className="bg-warm border-y border-border py-10 px-4 sm:px-6 lg:px-8"
    >
      <div className="container-max">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.12em] text-slate2 font-body mb-6">
          Technologies we work with
        </p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {technologies.map(({ name, abbr, bg, text }) => (
            <div
              key={name}
              data-testid={`tech-badge-${name.toLowerCase().replace(/[\s.]+/g, '-')}`}
              className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-border font-body text-sm font-medium text-navy shadow-sm transition-all duration-150 hover:border-primary hover:text-primary hover:-translate-y-0.5 hover:shadow-md cursor-default select-none"
            >
              <span
                className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${bg} ${text}`}
                aria-hidden="true"
              >
                {abbr}
              </span>
              {name}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

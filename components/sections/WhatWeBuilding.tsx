import Link from 'next/link'
import { publishedProducts } from '@/data/products'

const STATUS_COLORS: Record<string, string> = {
  Discovery: 'bg-slate-700 text-slate-300',
  Design: 'bg-blue-900/60 text-blue-300',
  'In Development': 'bg-primary/20 text-primary',
  'Internal Testing': 'bg-yellow-900/40 text-yellow-300',
  'Private Beta': 'bg-purple-900/40 text-purple-300',
  Live: 'bg-green-900/40 text-green-300',
}

export default function WhatWeBuilding() {
  const items = publishedProducts.slice(0, 3)

  if (items.length === 0) return null

  return (
    <section
      aria-labelledby="building-heading"
      data-testid="product-updates-section"
      className="section-padding bg-navy"
    >
      <div className="container-max">
        <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary font-body mb-3">
              In progress
            </p>
            <h2
              id="building-heading"
              className="font-display font-bold text-white text-3xl sm:text-4xl leading-tight"
            >
              What We&apos;re Building
            </h2>
          </div>
          <Link href="/updates" className="text-primary font-semibold font-body text-sm hover:underline shrink-0">
            View all updates →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((product) => (
            <article
              key={product.slug}
              data-testid={`product-update-${product.slug}`}
              className="bg-white/5 border border-white/10 rounded-2xl p-7 hover:bg-white/8 hover:border-white/20 transition-all duration-200 flex flex-col"
            >
              {/* Inline progress bar mockup */}
              <div className="mb-5 h-1 w-full bg-white/10 rounded-full overflow-hidden" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: product.status === 'Live' ? '100%' : product.status === 'Private Beta' ? '85%' : product.status === 'Internal Testing' ? '70%' : product.status === 'In Development' ? '50%' : product.status === 'Design' ? '30%' : '15%' }}
                />
              </div>

              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 font-body mb-1">
                    {product.category}
                  </p>
                  <h3 className="font-display font-bold text-white text-xl">{product.name}</h3>
                </div>
                <span
                  className={`shrink-0 text-xs font-body font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS_COLORS[product.status] ?? 'bg-white/10 text-white'}`}
                >
                  {product.status}
                </span>
              </div>

              <p className="font-body text-slate-400 text-sm leading-relaxed mb-5 flex-1">
                {product.description}
              </p>

              {product.currentMilestone && (
                <div className="pt-4 border-t border-white/10">
                  <p className="text-xs font-body text-slate-500 mb-1">Current focus</p>
                  <p className="text-sm font-body font-semibold text-white">{product.currentMilestone}</p>
                </div>
              )}
              {product.lastUpdated && (
                <p className="text-xs font-body text-slate-500 mt-3">
                  Updated {new Date(product.lastUpdated).toLocaleDateString('en-GB', { year: 'numeric', month: 'long' })}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

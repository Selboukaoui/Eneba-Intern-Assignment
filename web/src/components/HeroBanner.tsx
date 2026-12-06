import { ArrowRight, BadgePercent, ShieldCheck, TrendingDown } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../lib/formatPrice'
import type { HomeBlock, Product } from '../types'
import { GameArtwork } from './GameArtwork'

// The WebGL effect is large, so it loads after the first paint.
const GlowCursor = lazy(() => import('./GlowCursor'))

interface BannerSettings {
  eyebrow?: string
  image_url?: string
  image_alt?: string
  cta_label?: string
  cta_url?: string
  secondary_label?: string
  secondary_url?: string
  highlights?: { icon?: string; label: string }[]
}

const highlightIcons: Record<string, { Icon: LucideIcon; className: string }> = {
  shield: { Icon: ShieldCheck, className: 'text-[#63e3c2]' },
  trend: { Icon: TrendingDown, className: 'text-[#84e916]' },
  percent: { Icon: BadgePercent, className: 'text-[#D6AA18]' },
}

interface HeroBannerProps {
  block: HomeBlock
  featuredProduct?: Product
}

/** Banner block: every piece of text, link and the picture come from the backend. */
export function HeroBanner({ block, featuredProduct }: HeroBannerProps) {
  const reduceMotion = useReducedMotion()
  const settings = (block.settings ?? {}) as BannerSettings
  const offer = featuredProduct?.cheapest_offer ?? featuredProduct?.offers?.[0]

  return (
    <section className="relative isolate bg-[#1f0a4d]">
      {/* The whole picture: the box has the image's 16:9 ratio, so nothing is cropped on desktop. */}
      <div className="relative aspect-video w-full overflow-hidden">
        {settings.image_url ? (
          <img
            alt={settings.image_alt ?? ''}
            className="absolute inset-0 h-full w-full object-cover"
            fetchPriority="high"
            src={settings.image_url}
          />
        ) : (
          <GameArtwork
            className="absolute inset-0 h-full w-full"
            genre={featuredProduct?.genre ?? 'Adventure'}
            name={featuredProduct?.name ?? block.title}
            priority
          />
        )}

        {!reduceMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <Suspense fallback={null}>
              <GlowCursor color="#ffffff" secondaryColor="#94a3b8" />
            </Suspense>
          </div>
        )}

        {/* Short fade so the picture melts into the page below. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[10%] bg-gradient-to-t from-[#1f0a4d] to-transparent"
        />
      </div>

      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className="relative mx-auto -mt-4 max-w-7xl px-4 pb-10 sm:-mt-8 sm:px-6 lg:px-8"
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-3xl">
            {settings.eyebrow && (
              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#D6AA18]">
                <span className="h-[2px] w-8 bg-[#D6AA18]" />
                {settings.eyebrow}
              </div>
            )}

            <h1 className="mt-4 text-3xl font-black leading-[1.05] tracking-[-0.04em] text-white sm:text-4xl lg:text-5xl">
              {block.title}
            </h1>

            {block.subtitle && (
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
                {block.subtitle}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {settings.cta_label && settings.cta_url && (
                <Link
                  className="group inline-flex min-h-12 items-center gap-3 rounded-lg bg-[#D6AA18] px-6 font-extrabold text-[#211044] transition-colors duration-200 hover:bg-[#E3BA36]"
                  to={settings.cta_url}
                >
                  {settings.cta_label}
                  <ArrowRight
                    className="transition-transform duration-200 group-hover:translate-x-1"
                    size={18}
                  />
                </Link>
              )}

              {settings.secondary_label && settings.secondary_url && (
                <Link
                  className="inline-flex min-h-12 items-center gap-3 rounded-lg border border-white/25 bg-white/[0.03] px-6 font-bold text-white transition-colors duration-200 hover:border-white/50 hover:bg-white/[0.08]"
                  to={settings.secondary_url}
                >
                  <BadgePercent className="text-[#D6AA18]" size={18} />
                  {settings.secondary_label}
                </Link>
              )}
            </div>
          </div>

          {featuredProduct && (
            <div className="flex min-w-0 flex-wrap items-end justify-between gap-5 border-t border-white/20 pt-4 lg:min-w-72 lg:flex-col lg:items-start lg:justify-start">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
                  Featured game
                </p>
                <Link
                  className="mt-2 block truncate text-lg font-bold text-white transition-colors hover:text-[#D6AA18] sm:text-xl"
                  to={`/product/${featuredProduct.slug}`}
                >
                  {featuredProduct.name}
                </Link>
              </div>

              {offer && (
                <div className="shrink-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                    Best available price
                  </p>
                  <p className="mt-1 text-xl font-black text-[#D6AA18]">
                    {formatPrice(offer.price, offer.currency)}
                  </p>
                  <p className="text-xs text-white/50">From {offer.seller.name}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {settings.highlights && settings.highlights.length > 0 && (
          <ul className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs font-semibold text-white/60">
            {settings.highlights.map((item) => {
              const match = highlightIcons[item.icon ?? 'percent'] ?? highlightIcons.percent

              return (
                <li className="flex items-center gap-2" key={item.label}>
                  <match.Icon className={match.className} size={16} />
                  {item.label}
                </li>
              )
            })}
          </ul>
        )}
      </motion.div>
    </section>
  )
}

import { ArrowRight, BadgePercent } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { HomeBlock } from '../types'

interface PromoSettings {
  eyebrow?: string
  cta_label?: string
  cta_url?: string
}

/** Promo block: headline, text and link come from the backend. */
export function PromoStrip({ block }: { block: HomeBlock }) {
  const settings = (block.settings ?? {}) as PromoSettings
  const content = (
    <>
      {/* <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#D6AA18]/10">
        <BadgePercent className="text-[#D6AA18]" size={24} />
      </div>

      <div className="min-w-0 flex-1">
        {settings.eyebrow && (
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D6AA18]">
            {settings.eyebrow}
          </p>
        )}
        <h2 className="mt-1 text-xl font-black text-white sm:text-2xl">{block.title}</h2>
        {block.subtitle && <p className="mt-2 text-sm text-white/55">{block.subtitle}</p>}
      </div>

      {settings.cta_label && (
        <span className="inline-flex shrink-0 items-center gap-3 self-start text-sm font-bold text-[#D6AA18] transition-all duration-200 group-hover:gap-5 group-hover:text-[#E3BA36] sm:self-center">
          {settings.cta_label}
          <ArrowRight size={18} />
        </span>
      )} */}
    </>
  )

  const className =
    'group mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:px-6 lg:px-8'

  return (
    <section className="border-y border-white/[0.08] bg-[#29105e]">
      {/* {settings.cta_url ? (
        <Link className={className} to={settings.cta_url}>
          {content}
        </Link>
      ) : ( */}
        {/* <div className={className}>{content}</div> */}
      {/* )} */}
    </section>
  )
}

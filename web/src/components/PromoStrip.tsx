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
    <div></div>
  )


  return (
    <section className="border-y border-white/[0.08] bg-[#29105e]">
       {settings.cta_url ? (
        <Link  to={settings.cta_url}>
          {content}
        </Link>
      ) : ( 
        <div >{content}</div> 
      )}
    </section>
  )
}

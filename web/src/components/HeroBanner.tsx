import { Flame, ShoppingCart } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../lib/formatPrice'
import type { HomeBlock, Product } from '../types'
import { GameArtwork } from './GameArtwork'

interface BannerSettings {
  image_url?: string
  image_alt?: string
  cta_label?: string
}

interface HeroBannerProps {
  block: HomeBlock
  featuredProduct?: Product
}

/** Banner block: the picture, the top-left label and the button text come from the backend. */
export function HeroBanner({ block, featuredProduct }: HeroBannerProps) {
  const reduceMotion = useReducedMotion()
  const settings = (block.settings ?? {}) as BannerSettings
  const offer = featuredProduct?.cheapest_offer ?? featuredProduct?.offers?.[0]

  return (
    <section className="home-hero-banner bg-[#1f0a4d] px-4 pb-4 pt-6 sm:px-4 lg:px-10">
      <div className="relative mx-auto max-w-full">
        <div className="home-hero-banner__media relative w-full overflow-hidden rounded-xl shadow-2xl shadow-black/40 ring-1 ring-white/10">
          {settings.image_url ? (
            <>
              <img
                src={settings.image_url}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl opacity-40"
              />
              <img
                alt={settings.image_alt ?? ''}
                className="absolute inset-0 h-full w-full object-contain"
                fetchPriority="high"
                src={settings.image_url}
              />
            </>
          ) : (
            <GameArtwork
              className="absolute inset-0 h-full w-full"
              genre={featuredProduct?.genre ?? 'Adventure'}
              name={featuredProduct?.name ?? block.title}
              priority
            />
          )}

          {/* Top left: short label about the game (text comes from the block title). */}
          <div className="absolute left-3 top-3 z-10 sm:left-5 sm:top-4">
            <h1 className="inline-flex items-center gap-2 rounded-full bg-[#1f0a4d]/75 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#D6AA18] ring-1 ring-white/15 backdrop-blur-sm sm:text-xs">
              <Flame size={14} />
              {block.title}
            </h1>
          </div>
        </div>

        {/* Bottom right on the picture (on small screens it sits right under it). */}
        {featuredProduct && (
          <motion.aside
            animate={{ opacity: 1, y: 0 }}
            className="home-hero-banner__details z-10 mt-3 rounded-xl border border-white/15 bg-[#1f0a4d]/80 p-4 backdrop-blur-md sm:absolute sm:bottom-5 sm:right-5 sm:mt-0 sm:w-64 lg:bottom-6 lg:right-6"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
              Featured game
            </p>
            <Link
              className="mt-1 block truncate text-lg font-bold text-white transition-colors hover:text-[#D6AA18]"
              to={`/product/${featuredProduct.slug}`}
            >
              {featuredProduct.name}
            </Link>

            {offer && (
              <div className="mt-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                  Best available price
                </p>
                <p className="mt-1 text-xl font-black text-[#D6AA18]">
                  {formatPrice(offer.price, offer.currency)}
                </p>
                <p className="text-xs text-white/50">From {offer.seller.name}</p>
              </div>
            )}

            <Link
              className="group mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#D6AA18] px-5 font-extrabold text-[#211044] transition-colors duration-200 hover:bg-[#E3BA36]"
              to={`/product/${featuredProduct.slug}`}
            >
              <ShoppingCart
                className="transition-transform duration-200 group-hover:-translate-y-0.5"
                size={18}
              />
              {settings.cta_label ?? 'Buy now'}
            </Link>
          </motion.aside>
        )}
      </div>
    </section>
  )
}
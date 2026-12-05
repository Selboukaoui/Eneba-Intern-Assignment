import { ArrowRight, BadgePercent, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { GameArtwork } from '../components/GameArtwork'
import { ProductGridSkeleton } from '../components/ProductGridSkeleton'
import { ProductCarousel } from '../components/ProductShelf'
import { api, getErrorMessage } from '../lib/api'
import { formatPrice } from '../lib/formatPrice'
import type { ApiCollection, HomeBlock, Product } from '../types'

export function HomePage() {
  const [blocks, setBlocks] = useState<HomeBlock[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api.get<ApiCollection<HomeBlock>>('/home')
      .then(({ data }) => {
        if (active) setBlocks(data.data)
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const featuredProduct: Product | undefined = blocks
    .find((block) => block.type === 'featured_games')?.products[0]
    ?? blocks.find((block) => block.products.length > 0)?.products[0]
  const featuredOffer = featuredProduct?.cheapest_offer ?? featuredProduct?.offers?.[0]

  return (
    <>
      <section className="market-hero">
        <div className="market-hero__inner mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-[4.5rem]">
          <motion.div
            className="relative z-10"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: 'easeOut' }}
          >
            <span className="hero-kicker">
              <Zap aria-hidden="true" size={14} />
              Your next favorite starts here
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-black leading-[1.04] tracking-tight text-white sm:text-6xl">
              Great games.
              <span className="block text-sun">Better prices.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/65 sm:text-lg">
              Compare trusted sellers, discover what to play next, and make every gaming session count.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link className="button-primary" to="/store">
                  Explore the store
                  <ArrowRight aria-hidden="true" size={18} />
                </Link>
              </motion.div>
              <Link className="button-secondary" to="/store?sort=price_asc">
                Find a deal
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/65">
              <span className="inline-flex items-center gap-2"><ShieldCheck aria-hidden="true" className="text-emerald-300" size={17} /> Trusted sellers</span>
              <span className="inline-flex items-center gap-2"><BadgePercent aria-hidden="true" className="text-sun" size={17} /> Compare offers</span>
            </div>
          </motion.div>

          <motion.div
            className="hero-feature"
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
          >
            <div className="hero-feature__art">
              {featuredProduct
                ? <Link aria-label={`View ${featuredProduct.name}`} to={`/product/${featuredProduct.slug}`}>
                    <GameArtwork
                      className="hero-feature__cover"
                      genre={featuredProduct.genre}
                      imageUrl={featuredProduct.cover_image_url}
                      name={featuredProduct.name}
                      priority
                    />
                  </Link>
                : <GameArtwork className="hero-feature__cover" genre="Adventure" name="Your next quest" priority />}
              <span className="hero-feature__tag">
                <Sparkles aria-hidden="true" size={14} />
                Player pick
              </span>
            </div>
            <motion.div
              className="hero-price-card"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <p>{featuredOffer ? 'Best offer from' : 'Find your best offer'}</p>
              <strong>{featuredOffer ? formatPrice(featuredOffer.price, featuredOffer.currency) : 'Trusted sellers'}</strong>
              {featuredOffer && <span>{featuredOffer.seller.name}</span>}
            </motion.div>
            <div className="hero-feature__caption">
              <span>THE PLAYER'S MARKETPLACE</span>
              <strong>{featuredProduct?.name ?? 'More games. Better prices.'}</strong>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <Link className="deal-banner" to="/store?sort=price_asc">
          <span className="deal-banner__icon"><BadgePercent aria-hidden="true" size={24} /></span>
          <span className="min-w-0 flex-1">
            <span className="eyebrow">The deal radar</span>
            <strong>More playtime for less.</strong>
            <span className="deal-banner__copy">Compare prices from sellers and find your next great deal.</span>
          </span>
          <span className="deal-banner__cta">Browse deals <ArrowRight aria-hidden="true" size={16} /></span>
        </Link>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-4 pt-12 sm:px-6 sm:pt-14 lg:px-8">
        {error && <p className="mb-8 rounded-xl border border-rose-300/20 bg-rose-400/10 p-4 text-rose-100">{error}</p>}
        {isLoading && (
          <div className="mb-12">
            <div className="mb-5">
              <p className="eyebrow">Picked for players</p>
              <h2 className="section-title">Popular games</h2>
            </div>
            <ProductGridSkeleton count={4} />
          </div>
        )}
        {!isLoading && !error && blocks.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-surface px-6 py-12 text-center">
            <h2 className="text-xl font-bold text-white">The marketplace is warming up</h2>
            <p className="mt-2 text-sm text-white/55">Homepage picks will appear here as soon as they are available.</p>
          </div>
        )}
        {!isLoading && !error && blocks.map((block) => (
          block.products.length > 0
            ? <ProductCarousel
                eyebrow={block.type.replaceAll('_', ' ')}
                key={block.id}
                products={block.products}
                subtitle={block.subtitle}
                title={block.title}
              />
            : <section className="product-shelf" key={block.id}>
                <p className="eyebrow">{block.type.replaceAll('_', ' ')}</p>
                <h2 className="section-title">{block.title}</h2>
                <p className="mt-3 text-sm text-white/55">{block.subtitle ?? 'Games will appear here as the catalog grows.'}</p>
              </section>
        ))}
      </section>
    </>
  )
}

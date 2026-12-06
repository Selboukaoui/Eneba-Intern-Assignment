import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { HeroBanner } from '../components/HeroBanner'
import { PromoStrip } from '../components/PromoStrip'
import { ProductGridSkeleton } from '../components/ProductGridSkeleton'
import { ProductCarousel } from '../components/ProductShelf'
import { api, getErrorMessage } from '../lib/api'
import type { ApiCollection, HomeBlock, Product } from '../types'

export function HomePage() {
  const [blocks, setBlocks] = useState<HomeBlock[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const reduceMotion = useReducedMotion()

  // The page layout (which blocks, in which order) is decided by the backend.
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

  const featuredProduct: Product | undefined =
    blocks.find((block) => block.type === 'featured')?.products[0]
    ?? blocks.find((block) => block.products.length > 0)?.products[0]

  return (
    <main className="home-page overflow-hidden bg-[#1f0a4d]">
      {isLoading && (
        <>
          <div className="px-4 pt-6 sm:px-6 lg:px-8">
            <div className="home-hero-skeleton mx-auto w-full max-w-full animate-pulse rounded-2xl bg-[#29105e]" />
          </div>
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <ProductGridSkeleton count={4} />
          </div>
        </>
      )}

      {error && (
        <p className="mx-auto my-8 max-w-7xl rounded-xl border border-rose-300/20 bg-rose-400/10 p-4 text-sm text-rose-100">
          {error}
        </p>
      )}

      {!isLoading && !error && blocks.length === 0 && (
        <div className="mx-auto max-w-7xl border-y border-white/10 px-4 py-14 text-center">
          <h2 className="text-2xl font-bold text-white">The marketplace is warming up.</h2>
          <p className="mt-3 text-sm text-white/55">
            Homepage picks will appear here as soon as they are available.
          </p>
          <Link
            className="mt-6 inline-flex items-center gap-2 font-bold text-[#D6AA18] transition-colors hover:text-[#E3BA36]"
            to="/store"
          >
            Explore the store
            <ArrowRight size={17} />
          </Link>
        </div>
      )}

      {/* Each block is rendered by its type; the frontend adds no content of its own. */}
      {!isLoading && blocks.map((block, index) => {
        if (block.type === 'banner') {
          return <HeroBanner block={block} featuredProduct={featuredProduct} key={block.id} />
        }

        if (block.type === 'promo') {
          return <PromoStrip block={block} key={block.id} />
        }

        const productSectionIndex = blocks
          .slice(0, index)
          .filter((previousBlock) => previousBlock.type !== 'banner' && previousBlock.type !== 'promo')
          .length
        const backgroundColor = productSectionIndex % 2 === 0 ? 'first' : 'second'

        return (
          <motion.section
            className={`home-product-section home-product-section--${backgroundColor}`}
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            key={block.id}
            transition={{ duration: 0.5, ease: 'easeOut', delay: Math.min(index * 0.05, 0.15) }}
            viewport={{ once: true, amount: 0.1 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          >
            <div className="home-product-section__inner mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
              {block.products.length > 0 ? (
                <ProductCarousel
                  eyebrow={block.type.replaceAll('_', ' ')}
                  products={block.products}
                  subtitle={block.subtitle}
                  title={block.title}
                />
              ) : (
                <div className="py-2">
                  <p className="eyebrow">{block.type.replaceAll('_', ' ')}</p>
                  <h2 className="section-title mt-3">{block.title}</h2>
                  <p className="mt-3 text-sm text-white/55">
                    {block.subtitle ?? 'Games will appear here as the catalog grows.'}
                  </p>
                </div>
              )}
            </div>
          </motion.section>
        )
      })}
    </main>
  )
}
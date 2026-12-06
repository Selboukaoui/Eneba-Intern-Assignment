import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, BadgePercent, ShieldCheck, ShoppingCart, Star, Store } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { GameArtwork } from '../components/GameArtwork'
import { notifyCartUpdated } from '../lib/cartEvents'
import { formatPrice } from '../lib/formatPrice'
import { api, getErrorMessage } from '../lib/api'
import type { Product } from '../types'

export function ProductPage() {
  const { slug } = useParams()
  const { user, isLoading: isAuthLoading } = useAuth()
  const [offerQuantities, setOfferQuantities] = useState<Record<number, number>>({})
  const [addingOfferId, setAddingOfferId] = useState<number | null>(null)
  const [cartFeedback, setCartFeedback] = useState('')
  const [cartError, setCartError] = useState('')
  const [loadState, setLoadState] = useState<
    | { slug: string; status: 'loaded'; product: Product }
    | { slug: string; status: 'error'; message: string }
    | null
  >(null)

  useEffect(() => {
    let active = true

    api.get<{ data: Product }>(`/products/${slug}`)
      .then(({ data }) => {
        if (active && slug) setLoadState({ slug, status: 'loaded', product: data.data })
      })
      .catch((requestError: unknown) => {
        if (active && slug) setLoadState({ slug, status: 'error', message: getErrorMessage(requestError) })
      })

    return () => {
      active = false
    }
  }, [slug])

  const currentState = loadState?.slug === slug ? loadState : null

  async function addToCart(offerId: number, quantity: number) {
    setAddingOfferId(offerId)
    setCartFeedback('')
    setCartError('')

    try {
      await api.post('/cart/items', { offer_id: offerId, quantity })
      notifyCartUpdated()
      setCartFeedback(`${quantity} ${quantity === 1 ? 'key' : 'keys'} added to your cart.`)
    } catch (error: unknown) {
      setCartError(getErrorMessage(error))
    } finally {
      setAddingOfferId(null)
    }
  }

  if (!currentState) {
    return (
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8" role="status">
        <div className="product-detail-skeleton skeleton-shimmer" />
        <div className="space-y-4 py-8">
          <div className="h-3 w-36 rounded skeleton-shimmer" />
          <div className="h-10 max-w-md rounded skeleton-shimmer" />
          <div className="h-4 max-w-xl rounded skeleton-shimmer" />
          <div className="h-4 max-w-lg rounded skeleton-shimmer" />
          <span className="sr-only">Loading product details...</span>
        </div>
      </div>
    )
  }

  if (currentState.status === 'error') {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <p className="text-rose-200">{currentState.message}</p>
        <Link className="mt-5 inline-flex items-center gap-2 font-bold text-sun" to="/store">
          <ArrowLeft aria-hidden="true" size={17} /> Back to store
        </Link>
      </div>
    )
  }

  const { product } = currentState
  const cheapest = product.offers[0]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link className="inline-flex items-center gap-2 text-sm font-bold text-white/55 transition hover:text-white" to="/store">
        <ArrowLeft aria-hidden="true" size={16} /> Store
      </Link>

      <section className="mt-5 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <GameArtwork
          className="product-detail-art rounded-3xl border border-white/10"
          genre={product.genre}
          imageUrl={product.cover_image_url}
          name={product.name}
          priority
        />

        <div className="flex flex-col justify-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-violet-200/65">Digital game offers</p>
          <h1 className="mt-3 text-3xl font-black leading-tight text-white sm:text-5xl">{product.name}</h1>
          <p className="mt-4 max-w-2xl leading-7 text-white/65">{product.description}</p>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/60">
            {product.publisher && <span>Publisher: <strong className="text-white/85">{product.publisher}</strong></span>}
            {product.release_date && <span>Release: <strong className="text-white/85">{new Date(`${product.release_date}T00:00:00`).toLocaleDateString()}</strong></span>}
            <span className="inline-flex items-center gap-1.5"><Store aria-hidden="true" size={15} /> {product.offers.length} seller offers</span>
          </div>

          {cheapest && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sun/20 bg-sun/10 p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-white/55">Best current offer</p>
                <p className="mt-1 text-3xl font-black text-sun">{formatPrice(cheapest.price, cheapest.currency)}</p>
              </div>
              <span className="rounded-full bg-emerald-300/15 px-3 py-2 text-xs font-extrabold text-emerald-200">
                {cheapest.seller.name}
              </span>
            </div>
          )}
        </div>
      </section>

      <section className="mt-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-violet-200/65">Compare sellers</p>
            <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">Available offers</h2>
          </div>
          <p className="text-sm text-white/50">Sorted from lowest price</p>
        </div>

        <AnimatePresence mode="wait">
          {cartFeedback && (
            <motion.p
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 text-sm font-semibold text-emerald-200"
              exit={{ opacity: 0, y: -4 }}
              initial={{ opacity: 0, y: 5 }}
              role="status"
              transition={{ duration: 0.18 }}
            >
              {cartFeedback}
            </motion.p>
          )}
        </AnimatePresence>
        {cartError && <p className="mb-4 text-sm text-rose-200" role="alert">{cartError}</p>}

        {product.offers.length === 0
          ? <p className="rounded-2xl border border-white/10 bg-surface p-6 text-white/60">There are no active offers for this game right now.</p>
          : <div className="space-y-3">
              {product.offers.map((offer, index) => (
                <motion.article
                  className={`grid gap-4 rounded-2xl border p-4 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:px-6 ${index === 0 ? 'border-sun/35 bg-sun/10' : 'border-white/10 bg-surface'}`}
                  initial={{ opacity: 0, y: 10 }}
                  key={offer.id}
                  transition={{ duration: 0.28, delay: Math.min(index * 0.035, 0.18), ease: 'easeOut' }}
                  viewport={{ once: true, amount: 0.15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                >
                  <div className="flex items-center gap-3">
                    <span className={`grid h-11 w-11 place-items-center rounded-xl ${index === 0 ? 'bg-sun text-ink' : 'bg-white/10 text-white'}`}>
                      <Store aria-hidden="true" size={19} />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-extrabold text-white">{offer.seller.name}</h3>
                        {index === 0 && <span className="rounded-full bg-sun px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-ink">Best price</span>}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-white/55">
                        <span className="inline-flex items-center gap-1"><Star aria-hidden="true" className="fill-sun text-sun" size={12} /> {offer.seller.rating.toFixed(2)}</span>
                        <span>{offer.platform}</span>
                        <span>{offer.region}</span>
                        <span className="inline-flex items-center gap-1"><ShieldCheck aria-hidden="true" size={13} /> Digital delivery</span>
                      </div>
                    </div>
                  </div>

                  {offer.is_deal && offer.original_price && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-200">
                      <BadgePercent aria-hidden="true" size={15} />
                      Was {formatPrice(offer.original_price, offer.currency)}
                    </span>
                  )}

                  <div className="text-left sm:text-right">
                    <p className="text-xl font-black text-sun">{formatPrice(offer.price, offer.currency)}</p>
                    <p className="text-xs text-white/45">Instant digital offer</p>
                    {offer.available_keys === 0
                      ? <p className="mt-2 text-xs font-extrabold uppercase tracking-wide text-rose-200">Sold out</p>
                      : <p className="mt-2 text-xs font-semibold text-emerald-200">
                          {offer.available_keys} {offer.available_keys === 1 ? 'key' : 'keys'} available
                        </p>}
                    {user
                      ? offer.available_keys === 0
                        ? null
                        : <div className="mt-3 flex flex-wrap items-center gap-2 sm:justify-end">
                            <label className="sr-only" htmlFor={`offer-quantity-${offer.id}`}>
                              Quantity for {offer.seller.name}
                            </label>
                            <input
                              className="h-9 w-16 rounded-lg border border-white/15 bg-void/60 px-2 text-center text-sm text-white outline-none focus:border-sun/60"
                              id={`offer-quantity-${offer.id}`}
                              max={Math.min(offer.available_keys, 99)}
                              min={1}
                              onChange={(event) => {
                                const maxQuantity = Math.min(offer.available_keys, 99)
                                const value = Number.parseInt(event.target.value, 10)
                                const nextQuantity = Number.isNaN(value) ? 1 : Math.min(Math.max(value, 1), maxQuantity)
                                setOfferQuantities((current) => ({ ...current, [offer.id]: nextQuantity }))
                              }}
                              type="number"
                              value={Math.min(offerQuantities[offer.id] ?? 1, Math.min(offer.available_keys, 99))}
                            />
                            <motion.button
                              className="inline-flex items-center justify-center gap-2 rounded-lg bg-sun px-3 py-2 text-xs font-extrabold text-ink transition hover:bg-yellow-200 disabled:cursor-wait disabled:opacity-60"
                              disabled={addingOfferId !== null}
                              onClick={() => addToCart(offer.id, Math.min(offerQuantities[offer.id] ?? 1, Math.min(offer.available_keys, 99)))}
                              type="button"
                              whileTap={{ scale: 0.96 }}
                            >
                              <ShoppingCart aria-hidden="true" size={15} />
                              {addingOfferId === offer.id ? 'Adding...' : 'Add to cart'}
                            </motion.button>
                          </div>
                      : isAuthLoading
                        ? <span className="mt-3 block text-xs text-white/45">Checking account...</span>
                        : offer.available_keys > 0 && <Link className="mt-3 inline-flex rounded-lg border border-white/15 px-3 py-2 text-xs font-bold text-white/75 transition hover:border-sun/60 hover:text-sun" to="/login">
                            Sign in to add
                          </Link>}
                  </div>
                </motion.article>
              ))}
            </div>}
      </section>
    </div>
  )
}

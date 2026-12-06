import { ArrowRight, Gamepad2, ShoppingCart, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { notifyCartUpdated } from '../lib/cartEvents'
import { formatPrice } from '../lib/formatPrice'
import { api, getErrorMessage } from '../lib/api'
import type { CartResponse } from '../types'

export function CartPage() {
  const { user, isLoading: isAuthLoading } = useAuth()
  const [cart, setCart] = useState<CartResponse | null>(null)
  const [loadError, setLoadError] = useState('')
  const [removeError, setRemoveError] = useState('')
  const [removingItemId, setRemovingItemId] = useState<number | null>(null)

  useEffect(() => {
    if (!user) return

    let active = true
    api.get<CartResponse>('/cart')
      .then(({ data }) => {
        if (active) {
          setCart(data)
          setLoadError('')
        }
      })
      .catch((error: unknown) => {
        if (active) setLoadError(getErrorMessage(error))
      })

    return () => {
      active = false
    }
  }, [user])

  async function removeItem(itemId: number) {
    setRemovingItemId(itemId)
    setRemoveError('')

    try {
      const { data } = await api.delete<CartResponse>(`/cart/items/${itemId}`)
      setCart(data)
      notifyCartUpdated()
    } catch (error: unknown) {
      setRemoveError(getErrorMessage(error))
    } finally {
      setRemovingItemId(null)
    }
  }

  if (isAuthLoading) {
    return <p className="mx-auto max-w-7xl px-4 py-24 text-center text-white/60">Loading your account...</p>
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center">
        <ShoppingCart aria-hidden="true" className="mx-auto text-sun" size={42} />
        <h1 className="mt-5 text-3xl font-black text-white">Your cart</h1>
        <p className="mt-3 text-white/60">Sign in to view and manage your cart.</p>
        <Link className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sun px-5 py-3 font-extrabold text-ink transition hover:bg-yellow-200" to="/login">
          Sign in <ArrowRight aria-hidden="true" size={17} />
        </Link>
      </section>
    )
  }

  if (loadError) {
    return <p className="mx-auto max-w-7xl px-4 py-24 text-center text-rose-200" role="alert">{loadError}</p>
  }

  if (!cart) {
    return <p className="mx-auto max-w-7xl px-4 py-24 text-center text-white/60">Loading your cart...</p>
  }

  const canCheckout = cart.data.length > 0
    && cart.data.every((item) => item.is_available)
    && cart.totals.currencies.length === 1

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-violet-200/65">Ready for your next game?</p>
          <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">Your cart</h1>
        </div>
        <p className="text-sm text-white/55">{cart.totals.item_count} {cart.totals.item_count === 1 ? 'item' : 'items'}</p>
      </div>

      {removeError && <p className="mb-5 text-sm text-rose-200" role="alert">{removeError}</p>}

      {cart.data.length === 0
        ? <div className="rounded-2xl border border-white/10 bg-surface p-8 text-center">
            <p className="text-lg font-bold text-white">Your cart is empty.</p>
            <Link className="mt-4 inline-flex items-center gap-2 font-bold text-sun hover:text-yellow-200" to="/store">
              Browse games <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
        : <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-3">
              {cart.data.map((item) => (
                <article className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-surface p-4 sm:flex-row sm:items-center" key={item.id}>
                  <Link className="grid h-24 w-full shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-700 to-indigo-950 sm:w-24" to={`/product/${item.product.slug}`}>
                    {item.product.cover_image_url
                      ? <img alt="" className="h-full w-full object-cover" src={item.product.cover_image_url} />
                      : <Gamepad2 aria-hidden="true" className="text-white/45" size={34} />}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link className="font-extrabold text-white hover:text-sun" to={`/product/${item.product.slug}`}>{item.product.name}</Link>
                    <p className="mt-1 text-sm text-white/55">{item.offer.seller.name} · {item.offer.platform} · {item.offer.region}</p>
                    <p className="mt-1 text-xs text-white/45">Quantity: {item.quantity} · {formatPrice(item.unit_price, item.currency)} each</p>
                    {!item.is_available && (
                      <p className="mt-2 text-sm font-semibold text-rose-200">
                        {!item.offer.is_active
                          ? 'This offer is no longer available.'
                          : item.available_quantity === 0
                            ? 'Sold out — no keys are currently available.'
                            : `Only ${item.available_quantity} ${item.available_quantity === 1 ? 'key is' : 'keys are'} available, but your cart has ${item.quantity}.`}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <p className="font-black text-sun">{item.line_total ? formatPrice(item.line_total, item.currency) : 'Unavailable'}</p>
                    <button
                      aria-label={`Remove ${item.product.name} from cart`}
                      className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-semibold text-white/55 transition hover:bg-rose-400/10 hover:text-rose-200 disabled:opacity-50"
                      disabled={removingItemId !== null}
                      onClick={() => removeItem(item.id)}
                      type="button"
                    >
                      <Trash2 aria-hidden="true" size={16} />
                      {removingItemId === item.id ? 'Removing...' : 'Remove'}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <aside className="h-fit rounded-2xl border border-white/10 bg-surface p-5">
              <h2 className="text-lg font-extrabold text-white">Order summary</h2>
              {cart.totals.currencies.length === 0
                ? <p className="mt-4 text-sm text-white/55">No available offers to total.</p>
                : <div className="mt-4 space-y-4">
                    {cart.totals.currencies.map((summary) => (
                      <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4" key={summary.currency}>
                        <div>
                          <p className="text-sm text-white/55">Total ({summary.currency})</p>
                          <p className="text-xs text-white/40">{summary.item_count} {summary.item_count === 1 ? 'item' : 'items'}</p>
                        </div>
                        <p className="text-xl font-black text-sun">{formatPrice(summary.total, summary.currency)}</p>
                      </div>
                    ))}
                  </div>}
              {canCheckout
                ? <Link className="mt-6 flex w-full items-center justify-center rounded-xl bg-sun px-4 py-3 font-extrabold text-ink transition hover:bg-yellow-200" to="/checkout">
                    Proceed to checkout
                  </Link>
                : cart.data.length > 0 && <p className="mt-5 text-xs leading-5 text-white/45">
                    {cart.totals.currencies.length > 1
                      ? 'Checkout currently supports one currency at a time.'
                      : 'Remove unavailable offers before checkout.'}
                  </p>}
            </aside>
          </div>}
    </section>
  )
}

import { ArrowLeft, LockKeyhole, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { notifyCartUpdated } from '../lib/cartEvents'
import { formatPrice } from '../lib/formatPrice'
import { api, getErrorMessage } from '../lib/api'
import type { CartResponse, Order } from '../types'

const checkoutKeyStorage = 'checkout_idempotency_key'

interface CheckoutResponse {
  data: Order
}

function getIdempotencyKey(): string {
  const existingKey = sessionStorage.getItem(checkoutKeyStorage)
  if (existingKey) return existingKey

  const key = crypto.randomUUID()
  sessionStorage.setItem(checkoutKeyStorage, key)

  return key
}

export function CheckoutPage() {
  const { user, isLoading: isAuthLoading } = useAuth()
  const navigate = useNavigate()
  const [cart, setCart] = useState<CartResponse | null>(null)
  const [loadError, setLoadError] = useState('')
  const [checkoutError, setCheckoutError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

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

  async function completeCheckout() {
    setCheckoutError('')
    setIsSubmitting(true)

    try {
      const { data } = await api.post<CheckoutResponse>('/checkout', {}, {
        headers: { 'Idempotency-Key': getIdempotencyKey() },
      })
      notifyCartUpdated()
      sessionStorage.removeItem(checkoutKeyStorage)
      navigate('/orders', { state: { completedOrderId: data.data.id } })
    } catch (error: unknown) {
      setCheckoutError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isAuthLoading) {
    return <p className="mx-auto max-w-7xl px-4 py-24 text-center text-white/60">Loading your account...</p>
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-3xl font-black text-white">Sign in to checkout</h1>
        <p className="mt-3 text-white/60">Your cart is linked to your kaunoGames account.</p>
        <Link className="mt-6 inline-flex rounded-xl bg-sun px-5 py-3 font-extrabold text-ink transition hover:bg-yellow-200" to="/login">
          Sign in
        </Link>
      </section>
    )
  }

  if (loadError) {
    return <p className="mx-auto max-w-7xl px-4 py-24 text-center text-rose-200" role="alert">{loadError}</p>
  }

  if (!cart) {
    return <p className="mx-auto max-w-7xl px-4 py-24 text-center text-white/60">Loading checkout...</p>
  }

  const currencySummary = cart.totals.currencies.length === 1 ? cart.totals.currencies[0] : null
  const hasUnavailableItems = cart.data.some((item) => !item.is_available)
  const canCheckout = cart.data.length > 0
    && !hasUnavailableItems
    && currencySummary !== null

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link className="inline-flex items-center gap-2 text-sm font-bold text-white/55 transition hover:text-white" to="/cart">
        <ArrowLeft aria-hidden="true" size={16} /> Back to cart
      </Link>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="rounded-2xl border border-white/10 bg-surface p-6 sm:p-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-violet-200/65">Secure checkout</p>
          <h1 className="mt-2 text-3xl font-black text-white">Review your order</h1>
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-white/55">
            <ShieldCheck aria-hidden="true" size={16} /> Payment is simulated; no real charge will be made.
          </p>

          {checkoutError && <p className="mt-5 rounded-xl border border-rose-300/20 bg-rose-400/10 p-3 text-sm text-rose-100" role="alert">{checkoutError}</p>}

          {cart.data.length === 0
            ? <div className="mt-8 rounded-xl border border-white/10 p-5 text-center">
                <p className="text-white/65">Your cart is empty.</p>
                <Link className="mt-3 inline-block font-bold text-sun hover:text-yellow-200" to="/store">Browse games</Link>
              </div>
            : <div className="mt-7 divide-y divide-white/10">
                {cart.data.map((item) => (
                  <div className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0" key={item.id}>
                    <div>
                      <p className="font-bold text-white">{item.product.name}</p>
                      <p className="mt-1 text-xs text-white/50">{item.offer.seller.name} · {item.offer.platform} · Qty {item.quantity}</p>
                      {!item.is_available && <p className="mt-2 text-xs text-rose-200">This offer is no longer available.</p>}
                    </div>
                    <p className="shrink-0 font-extrabold text-sun">{item.line_total ? formatPrice(item.line_total, item.currency) : 'Unavailable'}</p>
                  </div>
                ))}
              </div>}
        </div>

        <aside className="h-fit rounded-2xl border border-white/10 bg-surface p-6">
          <h2 className="text-lg font-extrabold text-white">Payment summary</h2>
          {currencySummary
            ? <>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-sm text-white/55">Total ({currencySummary.currency})</span>
                  <span className="text-2xl font-black text-sun">{formatPrice(currencySummary.total, currencySummary.currency)}</span>
                </div>
                <button
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-sun px-4 py-3 font-extrabold text-ink transition hover:bg-yellow-200 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!canCheckout || isSubmitting}
                  onClick={completeCheckout}
                  type="button"
                >
                  <LockKeyhole aria-hidden="true" size={17} />
                  {isSubmitting ? 'Processing...' : 'Complete simulated payment'}
                </button>
              </>
            : <p className="mt-4 text-sm leading-6 text-white/55">
                {cart.totals.currencies.length > 1
                  ? 'Checkout currently supports one currency at a time.'
                  : 'Add an available offer to your cart to continue.'}
              </p>}
          {hasUnavailableItems && <p className="mt-3 text-xs leading-5 text-rose-200">Remove unavailable offers from your cart before checkout.</p>}
        </aside>
      </div>
    </section>
  )
}

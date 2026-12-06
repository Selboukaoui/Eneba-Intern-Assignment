import { Check, Clipboard, KeyRound, PackageCheck, ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { formatPrice } from '../lib/formatPrice'
import { api, getErrorMessage } from '../lib/api'
import type { ApiCollection, Order } from '../types'

interface OrdersLocationState {
  completedOrderId?: number
}

export function OrdersPage() {
  const { user, isLoading: isAuthLoading } = useAuth()
  const location = useLocation()
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [loadError, setLoadError] = useState('')
  const [copyMessage, setCopyMessage] = useState('')
  const completedOrderId = (location.state as OrdersLocationState | null)?.completedOrderId

  useEffect(() => {
    if (!user) return

    let active = true
    api.get<ApiCollection<Order>>('/orders')
      .then(({ data }) => {
        if (active) {
          setOrders(data.data)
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

  async function copyKey(value: string) {
    setCopyMessage('')

    try {
      await navigator.clipboard.writeText(value)
      setCopyMessage('Key copied to clipboard.')
    } catch {
      setCopyMessage('Could not copy the key. Select and copy it manually.')
    }
  }

  if (isAuthLoading) {
    return <p className="mx-auto max-w-7xl px-4 py-24 text-center text-white/60">Loading your account...</p>
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-3xl font-black text-white">Your orders</h1>
        <p className="mt-3 text-white/60">Sign in to view purchases and delivered keys.</p>
        <Link className="mt-6 inline-flex rounded-xl bg-sun px-5 py-3 font-extrabold text-ink transition hover:bg-yellow-200" to="/login">
          Sign in
        </Link>
      </section>
    )
  }

  if (loadError) {
    return <p className="mx-auto max-w-7xl px-4 py-24 text-center text-rose-200" role="alert">{loadError}</p>
  }

  if (!orders) {
    return <p className="mx-auto max-w-7xl px-4 py-24 text-center text-white/60">Loading your orders...</p>
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-violet-200/65">Your kaunoGames purchases</p>
      <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">Order history</h1>
      {completedOrderId && (
        <p className="mt-5 inline-flex items-center gap-2 rounded-xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm font-semibold text-emerald-100" role="status">
          <Check aria-hidden="true" size={17} /> Order #{completedOrderId} complete. Your keys are ready.
        </p>
      )}
      {copyMessage && <p className="mt-4 text-sm text-white/70" role="status">{copyMessage}</p>}

      {orders.length === 0
        ? <div className="mt-7 rounded-2xl border border-white/10 bg-surface p-8 text-center">
            <ShoppingBag aria-hidden="true" className="mx-auto text-white/40" size={36} />
            <p className="mt-4 font-bold text-white">No purchases yet.</p>
            <Link className="mt-3 inline-block font-bold text-sun hover:text-yellow-200" to="/store">Find a game</Link>
          </div>
        : <div className="mt-7 space-y-5">
            {orders.map((order) => (
              <article className="overflow-hidden rounded-2xl border border-white/10 bg-surface" key={order.id}>
                <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-300/10 text-emerald-200">
                      <PackageCheck aria-hidden="true" size={20} />
                    </span>
                    <div>
                      <h2 className="font-extrabold text-white">Order #{order.id}</h2>
                      <p className="text-xs text-white/45">{new Date(order.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-sun">{formatPrice(order.total, order.currency)}</p>
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-200">{order.status}</p>
                  </div>
                </header>

                <div className="divide-y divide-white/10 px-5">
                  {order.items.map((item) => (
                    <section className="py-5" key={item.id}>
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-white">{item.product_name}</h3>
                          <p className="mt-1 text-xs text-white/50">{item.seller_name} · {item.platform} · {item.region} · Qty {item.quantity}</p>
                        </div>
                        <p className="text-sm font-bold text-white/75">{formatPrice(item.unit_price, order.currency)} each</p>
                      </div>

                      {item.keys.length > 0
                        ? <div className="mt-4 space-y-2">
                            {item.keys.map((deliveredKey) => (
                              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-void/50 p-3" key={deliveredKey.id}>
                                <span className="inline-flex items-center gap-2 font-mono text-sm text-violet-100">
                                  <KeyRound aria-hidden="true" className="text-sun" size={16} />
                                  {deliveredKey.value}
                                </span>
                                <button
                                  className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-bold text-white/65 transition hover:bg-white/10 hover:text-white"
                                  onClick={() => copyKey(deliveredKey.value)}
                                  type="button"
                                >
                                  <Clipboard aria-hidden="true" size={14} /> Copy key
                                </button>
                              </div>
                            ))}
                          </div>
                        : <p className="mt-3 text-sm text-white/45">No keys are available for this order item.</p>}
                    </section>
                  ))}
                </div>
              </article>
            ))}
          </div>}
    </section>
  )
}

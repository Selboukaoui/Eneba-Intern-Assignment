import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { ArrowRight, Gamepad2, LogOut, Search, ShoppingCart, UserRound } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { getErrorMessage, api } from '../lib/api'
import { cartUpdatedEvent } from '../lib/cartEvents'
import type { ApiCollection, CartResponse, Product } from '../types'

function SearchBox() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<Product[]>([])
  const [suggestionError, setSuggestionError] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    const search = query.trim()

    if (search.length < 2) {
      return
    }

    let active = true
    const timeout = window.setTimeout(() => {
      api.get<ApiCollection<Product>>('/search/suggestions', { params: { q: search } })
        .then(({ data }) => {
          if (active) {
            setSuggestions(data.data)
            setSuggestionError('')
          }
        })
        .catch((error: unknown) => {
          if (active) {
            setSuggestionError(getErrorMessage(error))
            setSuggestions([])
          }
        })
        .finally(() => {
          if (active) setIsSearching(false)
        })
    }, 220)

    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [query])

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const search = query.trim()
    if (!search) return

    setIsOpen(false)
    setIsSearching(false)
    navigate(`/store?q=${encodeURIComponent(search)}`)
  }

  function selectProduct(product: Product) {
    setQuery(product.name)
    setIsOpen(false)
    setIsSearching(false)
    navigate(`/product/${product.slug}`)
  }

  return (
    <div className="relative w-full max-w-xl">
      <form className="search-form flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 transition focus-within:border-sun/70 focus-within:bg-white/15" onSubmit={submitSearch}>
        <Search aria-hidden="true" className="shrink-0 text-white/55" size={18} />
        <input
          aria-label="Search games"
          aria-controls="search-suggestions"
          aria-expanded={isOpen && query.trim().length >= 2}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/45"
          onBlur={() => window.setTimeout(() => setIsOpen(false), 120)}
          onChange={(event) => {
            const value = event.target.value
            setQuery(value)
            setIsOpen(true)
            if (value.trim().length < 2) {
              setIsSearching(false)
              setSuggestions([])
              setSuggestionError('')
            } else {
              setIsSearching(true)
              setSuggestions([])
              setSuggestionError('')
            }
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search games, genres, and more"
          value={query}
        />
        <button className="hidden rounded-lg bg-sun px-3 py-1.5 text-xs font-extrabold text-ink transition hover:bg-yellow-200 sm:block" type="submit">
          Search
        </button>
      </form>

      <AnimatePresence>
        {isOpen && query.trim().length >= 2 && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="search-suggestions absolute left-0 right-0 top-[calc(100%+0.5rem)] z-40 overflow-hidden rounded-xl border border-white/10 bg-header shadow-2xl shadow-black/40"
            exit={{ opacity: 0, y: -5 }}
            id="search-suggestions"
            initial={{ opacity: 0, y: -7 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            {isSearching
              ? <p className="p-4 text-sm text-white/55">Searching games...</p>
              : suggestionError
                ? <p className="p-4 text-sm text-rose-200">{suggestionError}</p>
                : suggestions.length > 0
                  ? suggestions.slice(0, 5).map((product, index) => (
                      <motion.button
                        animate={{ opacity: 1, x: 0 }}
                        className="flex w-full items-center gap-3 p-3 text-left transition hover:bg-white/10"
                        initial={{ opacity: 0, x: -5 }}
                        key={product.id}
                        onMouseDown={() => selectProduct(product)}
                        transition={{ delay: index * 0.025, duration: 0.16 }}
                        type="button"
                        whileHover={{ x: 3 }}
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-violet-500/20 text-violet-100">
                          <Gamepad2 aria-hidden="true" size={20} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-white">{product.name}</span>
                          <span className="block text-xs text-white/50">{product.genre} | {product.offers_count} offers</span>
                        </span>
                        <ArrowRight aria-hidden="true" className="text-white/40" size={16} />
                      </motion.button>
                    ))
                  : <p className="p-4 text-sm text-white/55">No matching games yet.</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function SiteLayout() {
  const { user, isLoading, authError, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { scrollY } = useScroll()
  const [isScrolled, setIsScrolled] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [cartState, setCartState] = useState<{ userId: number; hasItems: boolean; error: string } | null>(null)
  const hasCartItems = Boolean(user && cartState?.userId === user.id && cartState.hasItems)
  const cartError = user && cartState?.userId === user.id ? cartState.error : ''

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 12
    setIsScrolled((current) => current === next ? current : next)
  })

  useEffect(() => {
    if (!user) return

    let active = true
    const refreshCart = () => {
      api.get<CartResponse>('/cart')
        .then(({ data }) => {
          if (active) setCartState({ userId: user.id, hasItems: data.data.length > 0, error: '' })
        })
        .catch((error: unknown) => {
          if (active) setCartState({ userId: user.id, hasItems: false, error: getErrorMessage(error) })
        })
    }

    refreshCart()
    window.addEventListener(cartUpdatedEvent, refreshCart)

    return () => {
      active = false
      window.removeEventListener(cartUpdatedEvent, refreshCart)
    }
  }, [user])

  async function handleLogout() {
    setLogoutError('')

    try {
      await logout()
      navigate('/')
    } catch (error) {
      setLogoutError(getErrorMessage(error))
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-void text-white">

      <motion.header
        animate={{ boxShadow: isScrolled ? '0 12px 28px rgba(8, 2, 24, 0.3)' : '0 0 0 rgba(8, 2, 24, 0)' }}
        className={`site-header sticky top-0 z-30 border-b border-white/10 bg-header/95 backdrop-blur-xl${isScrolled ? ' site-header--scrolled' : ''}`}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <div className="site-header__inner mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link className="flex shrink-0 items-center gap-2 text-xl font-black tracking-tight text-white" to="/">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-sun text-ink">
              <Gamepad2 aria-hidden="true" size={21} />
            </span>
            <span aria-label="kaunoGames"><span>kauno</span><span className="text-sun">Games</span></span>
          </Link>

          <nav className="hidden items-center gap-5 text-sm font-semibold text-white/65 lg:flex">
            <NavLink className={({ isActive }) => isActive ? 'text-sun' : 'transition hover:text-white'} to="/store">Store</NavLink>
            <Link className="transition hover:text-white" to="/store?sort=price_asc">Deals</Link>
          </nav>

          <div className="order-3 w-full lg:order-none lg:mx-auto lg:max-w-xl">
            <SearchBox />
          </div>

          <div className="ml-auto flex items-center gap-3">
            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
              <Link aria-label={hasCartItems ? 'View cart, items in cart' : 'View cart'} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm font-bold text-white/75 transition hover:border-sun/60 hover:text-sun" to="/cart">
              <span className="relative inline-flex">
                <ShoppingCart aria-hidden="true" size={17} />
                {hasCartItems && <span aria-hidden="true" className="absolute -right-1.5 -top-1 h-2.5 w-2.5 rounded-full border-2 border-header bg-red-500" />}
              </span>
              <span className="hidden sm:inline">Cart</span>
              </Link>
            </motion.div>
            {isLoading
              ? <span className="hidden h-9 w-20 animate-pulse rounded-lg bg-white/10 sm:block" />
              : user
                ? <>
                    <Link className="hidden text-sm font-bold text-white/65 transition hover:text-sun sm:inline" to="/orders">Orders</Link>
                    <span className="hidden max-w-28 truncate text-sm font-semibold text-white/75 sm:block">{user.name}</span>
                    <button aria-label="Sign out" className="rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-sun" onClick={handleLogout} type="button">
                      <LogOut aria-hidden="true" size={18} />
                    </button>
                  </>
                : <Link className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm font-bold transition hover:border-sun/60 hover:text-sun" to="/login">
                    <UserRound aria-hidden="true" size={17} />
                    <span>Sign in</span>
                  </Link>}
          </div>
        </div>
        {(authError || logoutError || cartError) && <p className="mx-auto max-w-7xl px-4 pb-3 text-sm text-rose-200 sm:px-6 lg:px-8">{authError || logoutError || cartError}</p>}
      </motion.header>

      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          animate={{ opacity: 1, y: 0 }}
          className="flex-1"
          exit={{ opacity: 0, y: -4 }}
          initial={{ opacity: 0, y: 7 }}
          key={location.pathname}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>

      <footer className="mt-20 border-t border-white/10 bg-header">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Link aria-label="kaunoGames" className="font-black tracking-wider text-white" to="/">
            <span>kauno</span><span className="text-sun">Games</span>
          </Link>
          <p>Find your next favorite game at a price you'll love.</p>
          <Link className="transition hover:text-sun" to="/store">Browse the store</Link>
        </div>
      </footer>
    </div>
  )
}

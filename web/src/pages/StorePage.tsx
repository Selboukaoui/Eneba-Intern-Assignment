import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { motion } from 'motion/react'
import { Filter, RotateCcw, Search } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { ProductGridSkeleton } from '../components/ProductGridSkeleton'
import { ProductGrid } from '../components/ProductShelf'
import { api, getErrorMessage } from '../lib/api'
import type { PaginatedProducts } from '../types'

interface CatalogState {
  query: string
  result?: PaginatedProducts
  error?: string
}

interface StoreFiltersProps {
  platforms: string[]
  regions: string[]
  searchParams: URLSearchParams
  onApply: (params: URLSearchParams) => void
  onClear: () => void
}

function StoreFilters({ platforms, regions, searchParams, onApply, onClear }: StoreFiltersProps) {
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [platform, setPlatform] = useState(searchParams.get('platform') ?? '')
  const [region, setRegion] = useState(searchParams.get('region') ?? '')
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') ?? '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') ?? '')
  const [sort, setSort] = useState(searchParams.get('sort') ?? 'popular')

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = new URLSearchParams()
    if (query.trim()) next.set('q', query.trim())
    if (platform) next.set('platform', platform)
    if (region) next.set('region', region)
    if (minPrice) next.set('min_price', minPrice)
    if (maxPrice) next.set('max_price', maxPrice)
    if (sort) next.set('sort', sort)
    onApply(next)
  }

  return (
    <form className="mb-8 grid gap-3 rounded-2xl border border-white/10 bg-surface p-4 sm:grid-cols-2 lg:grid-cols-6" onSubmit={applyFilters}>
      <label className="sm:col-span-2 lg:col-span-2">
        <span className="mb-1.5 block text-xs font-bold text-white/60">Game title</span>
        <span className="flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-void/60 px-3 focus-within:border-sun/60">
          <Search aria-hidden="true" className="text-white/45" size={17} />
          <input className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35" onChange={(event) => setQuery(event.target.value)} placeholder="Search games..." value={query} />
        </span>
      </label>

      <label>
        <span className="mb-1.5 block text-xs font-bold text-white/60">Platform</span>
        <select className="h-11 w-full rounded-lg border border-white/10 bg-void/60 px-3 text-sm text-white outline-none focus:border-sun/60" onChange={(event) => setPlatform(event.target.value)} value={platform}>
          <option value="">All platforms</option>
          {platforms.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>

      <label>
        <span className="mb-1.5 block text-xs font-bold text-white/60">Region</span>
        <select className="h-11 w-full rounded-lg border border-white/10 bg-void/60 px-3 text-sm text-white outline-none focus:border-sun/60" onChange={(event) => setRegion(event.target.value)} value={region}>
          <option value="">All regions</option>
          {regions.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>

      <label>
        <span className="mb-1.5 block text-xs font-bold text-white/60">Min price</span>
        <input className="h-11 w-full rounded-lg border border-white/10 bg-void/60 px-3 text-sm text-white outline-none focus:border-sun/60" min="0" onChange={(event) => setMinPrice(event.target.value)} placeholder="€0" step="0.01" type="number" value={minPrice} />
      </label>

      <label>
        <span className="mb-1.5 block text-xs font-bold text-white/60">Max price</span>
        <input className="h-11 w-full rounded-lg border border-white/10 bg-void/60 px-3 text-sm text-white outline-none focus:border-sun/60" min="0" onChange={(event) => setMaxPrice(event.target.value)} placeholder="Any" step="0.01" type="number" value={maxPrice} />
      </label>

      <label className="sm:col-span-2 lg:col-span-2">
        <span className="mb-1.5 block text-xs font-bold text-white/60">Sort by</span>
        <select className="h-11 w-full rounded-lg border border-white/10 bg-void/60 px-3 text-sm text-white outline-none focus:border-sun/60" onChange={(event) => setSort(event.target.value)} value={sort}>
          <option value="popular">Most popular</option>
          <option value="relevance">Best match</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="newest">Newest releases</option>
        </select>
      </label>

      <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
        <button className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-sun px-4 text-sm font-extrabold text-ink transition hover:bg-yellow-200" type="submit">
          <Filter aria-hidden="true" size={16} />
          Apply filters
        </button>
        <button aria-label="Clear filters" className="grid h-11 w-11 place-items-center rounded-lg border border-white/15 text-white/60 transition hover:border-white/40 hover:text-white" onClick={onClear} type="button">
          <RotateCcw aria-hidden="true" size={16} />
        </button>
      </div>
    </form>
  )
}

export function StorePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryString = searchParams.toString()
  const [catalog, setCatalog] = useState<CatalogState | null>(null)

  useEffect(() => {
    let active = true
    const params = Object.fromEntries(new URLSearchParams(queryString))

    api.get<PaginatedProducts>('/products', { params })
      .then(({ data }) => {
        if (active) setCatalog({ query: queryString, result: data })
      })
      .catch((requestError: unknown) => {
        if (active) setCatalog({ query: queryString, error: getErrorMessage(requestError) })
      })

    return () => {
      active = false
    }
  }, [queryString])

  const currentCatalog = catalog?.query === queryString ? catalog : null
  const result = currentCatalog?.result ?? null
  const error = currentCatalog?.error ?? ''
  const isLoading = currentCatalog === null

  function goToPage(page: number) {
    const next = new URLSearchParams(searchParams)
    if (page > 1) next.set('page', String(page))
    else next.delete('page')
    setSearchParams(next)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
        initial={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <p className="eyebrow">The game catalog</p>
        <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">Find your next game</h1>
        <p className="mt-2 text-white/55">Search the catalog and compare active seller offers.</p>
      </motion.div>

      <motion.div
        animate={{ opacity: 1, y: 0 }}
        initial={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.3, delay: 0.05, ease: 'easeOut' }}
      >
        <StoreFilters
          key={queryString}
          onApply={setSearchParams}
          onClear={() => setSearchParams({})}
          platforms={result?.filters.platforms ?? []}
          regions={result?.filters.regions ?? []}
          searchParams={searchParams}
        />
      </motion.div>

      <div className="mb-5 flex items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-white/60">
          {isLoading ? 'Searching...' : `${result?.meta.total ?? 0} games found`}
        </p>
        {error && <p className="text-sm text-rose-200">{error}</p>}
      </div>

      {!isLoading && result?.data.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-surface px-6 py-16 text-center">
          <h2 className="text-xl font-bold text-white">No games found</h2>
          <p className="mt-2 text-sm text-white/55">Try a different title or adjust your filters.</p>
        </div>
      )}
      {isLoading && <ProductGridSkeleton count={8} />}
      {!isLoading && result && result.data.length > 0 && <ProductGrid products={result.data} />}

      {result && result.meta.last_page > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button className="rounded-lg border border-white/15 px-4 py-2 text-sm font-bold text-white/75 transition disabled:cursor-not-allowed disabled:opacity-40 hover:border-white/40" disabled={result.meta.current_page <= 1} onClick={() => goToPage(result.meta.current_page - 1)} type="button">
            Previous
          </button>
          <span className="text-sm text-white/60">Page {result.meta.current_page} of {result.meta.last_page}</span>
          <button className="rounded-lg border border-white/15 px-4 py-2 text-sm font-bold text-white/75 transition disabled:cursor-not-allowed disabled:opacity-40 hover:border-white/40" disabled={result.meta.current_page >= result.meta.last_page} onClick={() => goToPage(result.meta.current_page + 1)} type="button">
            Next
          </button>
        </div>
      )}
    </div>
  )
}

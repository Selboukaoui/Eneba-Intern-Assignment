import { ArrowUpRight, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GameArtwork } from './GameArtwork'
import { formatPrice } from '../lib/formatPrice'
import type { Product } from '../types'

export function ProductCard({ product }: { product: Product }) {
  const cheapest = product.cheapest_offer ?? product.offers?.[0]

  return (
    <article className="product-card group overflow-hidden rounded-2xl border border-white/10 bg-surface">
      <Link
        aria-label={`View ${product.name}`}
        className="game-cover group relative block overflow-hidden"
        to={`/product/${product.slug}`}
      >
        <GameArtwork genre={product.genre} imageUrl={product.cover_image_url} name={product.name} showTitle={false} />
        <span className="game-cover__badge">Digital edition</span>
        <span className="game-cover__arrow">
          <ArrowUpRight aria-hidden="true" size={18} />
        </span>
      </Link>

      <div className="p-4">
        <Link
          className="line-clamp-1 text-base font-bold text-white transition hover:text-sun"
          to={`/product/${product.slug}`}
        >
          {product.name}
        </Link>
        <div className="mt-3 flex items-end justify-between gap-2 border-t border-white/10 pt-3">
          <div>
            <p className="text-xs text-white/55">From</p>
            <p className="text-lg font-extrabold text-sun">
              {cheapest ? formatPrice(product.minimum_price ?? cheapest.price, cheapest.currency) : 'Unavailable'}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-white/60">
            <Store aria-hidden="true" size={14} />
            {product.offers_count ?? product.offers?.length ?? 0} offers
          </span>
        </div>
      </div>
    </article>
  )
}

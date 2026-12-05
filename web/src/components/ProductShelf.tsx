import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useRef } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ProductCard } from './ProductCard'
import type { Product } from '../types'

const gridVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.045, delayChildren: 0.025 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: 'easeOut' as const } },
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <motion.div
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5"
      initial="hidden"
      variants={gridVariants}
      viewport={{ once: true, amount: 0.08 }}
      whileInView="visible"
    >
      {products.map((product) => (
        <motion.div key={product.id} variants={cardVariants}>
          <ProductCard product={product} />
        </motion.div>
      ))}
    </motion.div>
  )
}

interface ProductCarouselProps {
  title: string
  subtitle: string | null
  eyebrow: string
  products: Product[]
}

export function ProductCarousel({ title, subtitle, eyebrow, products }: ProductCarouselProps) {
  const railRef = useRef<HTMLDivElement>(null)

  function scrollRail(direction: -1 | 1) {
    railRef.current?.scrollBy({
      left: direction * Math.max(railRef.current.clientWidth * 0.78, 280),
      behavior: 'smooth',
    })
  }

  return (
    <section className="product-shelf">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="mt-1.5 text-sm text-white/55">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          <Link className="mr-2 hidden text-sm font-bold text-sun transition hover:text-yellow-200 sm:inline-flex" to="/store">
            View all
          </Link>
          <motion.button
            aria-label={`Scroll ${title} left`}
            className="carousel-control"
            onClick={() => scrollRail(-1)}
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.94 }}
          >
            <ArrowLeft aria-hidden="true" size={17} />
          </motion.button>
          <motion.button
            aria-label={`Scroll ${title} right`}
            className="carousel-control"
            onClick={() => scrollRail(1)}
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.94 }}
          >
            <ArrowRight aria-hidden="true" size={17} />
          </motion.button>
        </div>
      </div>

      <motion.div
        className="product-carousel"
        initial="hidden"
        ref={railRef}
        variants={gridVariants}
        viewport={{ once: true, amount: 0.08 }}
        whileInView="visible"
      >
        {products.map((product) => (
          <motion.div className="product-carousel__item" key={product.id} variants={cardVariants}>
            <ProductCard product={product} />
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}

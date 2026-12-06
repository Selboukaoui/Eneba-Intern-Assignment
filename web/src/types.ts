export interface User {
  id: number
  name: string
  email: string
}

export interface Seller {
  id: number
  name: string
  slug: string
  rating: number
}

export interface Offer {
  id: number
  platform: string
  region: string
  price: number
  original_price: number | null
  currency: string
  is_deal: boolean
  available_keys: number
  seller: Seller
}

export interface CartItem {
  id: number
  offer_id: number
  quantity: number
  available_quantity: number
  unit_price: string
  line_total: string | null
  is_available: boolean
  currency: string
  offer: {
    is_active: boolean
    platform: string
    region: string
    seller: Pick<Seller, 'name' | 'rating'>
  }
  product: Pick<Product, 'id' | 'name' | 'slug' | 'genre' | 'cover_image_url'>
}

export interface CartCurrencyTotal {
  currency: string
  item_count: number
  subtotal: string
  total: string
}

export interface CartResponse {
  data: CartItem[]
  totals: {
    item_count: number
    currencies: CartCurrencyTotal[]
  }
}

export interface DeliveredKey {
  id: number
  value: string
}

export interface OrderItem {
  id: number
  offer_id: number | null
  product_name: string
  seller_name: string
  platform: string
  region: string
  unit_price: string
  quantity: number
  keys: DeliveredKey[]
}

export interface Order {
  id: number
  status: string
  total: string
  currency: string
  payment_reference: string | null
  created_at: string
  paid_at: string | null
  items: OrderItem[]
}

export interface Product {
  id: number
  name: string
  slug: string
  description: string | null
  genre: string | null
  publisher: string | null
  cover_image_url: string | null
  release_date: string | null
  popularity_score: number
  minimum_price: number | string | null
  offers_count: number
  cheapest_offer: Offer | null
  offers: Offer[]
}

export interface HomeBlock {
  id: number
  key: string
  type: string
  title: string
  subtitle: string | null
  settings: Record<string, unknown> | null
  products: Product[]
}

export interface ApiCollection<T> {
  data: T[]
}

export interface PaginatedProducts extends ApiCollection<Product> {
  links: {
    first: string | null
    last: string | null
    prev: string | null
    next: string | null
  }
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
  filters: {
    platforms: string[]
    regions: string[]
  }
}

export interface AuthResponse {
  user: User
  token: string
}

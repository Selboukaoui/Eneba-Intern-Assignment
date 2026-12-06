import { MotionConfig } from 'motion/react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { SiteGlowCursor } from './components/SiteGlowCursor'
import './App.css'
import { SiteLayout } from './components/SiteLayout'
import { AuthPage } from './pages/AuthPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { HomePage } from './pages/HomePage'
import { OrdersPage } from './pages/OrdersPage'
import { ProductPage } from './pages/ProductPage'
import { StorePage } from './pages/StorePage'

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 text-center">
      <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-violet-200/65">404 | page not found</p>
      <h1 className="mt-3 text-4xl font-black text-white">This level does not exist.</h1>
      <Link className="mt-6 inline-flex rounded-xl bg-sun px-5 py-3 font-extrabold text-ink" to="/">Return home</Link>
    </div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <SiteGlowCursor />
          <Routes>
            <Route element={<SiteLayout />}>
              <Route element={<HomePage />} path="/" />
              <Route element={<StorePage />} path="/store" />
              <Route element={<ProductPage />} path="/product/:slug" />
              <Route element={<CartPage />} path="/cart" />
              <Route element={<CheckoutPage />} path="/checkout" />
              <Route element={<OrdersPage />} path="/orders" />
              <Route element={<AuthPage mode="login" />} path="/login" />
              <Route element={<AuthPage mode="register" />} path="/register" />
              <Route element={<NotFoundPage />} path="/404" />
              <Route element={<Navigate replace to="/404" />} path="*" />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}

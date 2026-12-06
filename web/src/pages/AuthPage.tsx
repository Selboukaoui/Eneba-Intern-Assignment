import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, Gamepad2, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { getErrorMessage } from '../lib/api'

interface AuthPageProps {
  mode: 'login' | 'register'
}

export function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === 'register'
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      if (isRegister) {
        await register(name, email, password, confirmation)
      } else {
        await login(email, password)
      }

      navigate('/')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-background grid min-h-[70vh] place-items-center px-4 py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-surface shadow-2xl shadow-black/30 md:grid-cols-[0.9fr_1.1fr]">
        <aside className="hidden flex-col justify-between bg-gradient-to-br from-violet-600/70 via-purple-800 to-indigo-950 p-8 md:flex">
          <Link className="flex items-center gap-2 text-lg font-black text-white" to="/">
            <Gamepad2 aria-hidden="true" className="text-sun" size={23} />
            <span aria-label="kaunoGames"><span>kauno</span><span className="text-sun">Games</span></span>
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-violet-100/70">Player account</p>
            <h1 className="mt-3 text-4xl font-black leading-tight text-white">
              {isRegister ? 'Your next level starts here.' : 'Welcome back, player.'}
            </h1>
            <p className="mt-4 leading-7 text-white/65">
              Save your favorites, keep your purchases together, and find more games worth playing.
            </p>
          </div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-white/60">
            <ShieldCheck aria-hidden="true" size={15} /> Secure access powered by Sanctum
          </p>
        </aside>

        <div className="p-6 sm:p-9">
          <Link className="text-sm font-bold text-white/55 transition hover:text-white" to="/">
            <ArrowLeft aria-hidden="true" className="mr-1 inline" size={16} /> Back to store
          </Link>
          <h2 className="mt-7 text-2xl font-black text-white sm:text-3xl">
            {isRegister ? 'Create your account' : 'Sign in'}
          </h2>
          <p className="mt-2 text-sm text-white/55">
            {isRegister ? 'Join the community and start exploring.' : 'Pick up where your next adventure begins.'}
          </p>

          <form className="mt-7 space-y-4" onSubmit={submit}>
            {isRegister && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-bold text-white/75">Name</span>
                <input autoComplete="name" className="h-12 w-full rounded-xl border border-white/10 bg-void/60 px-4 text-white outline-none transition focus:border-sun/70" maxLength={255} onChange={(event) => setName(event.target.value)} required value={name} />
              </label>
            )}
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold text-white/75">Email address</span>
              <input autoComplete="email" className="h-12 w-full rounded-xl border border-white/10 bg-void/60 px-4 text-white outline-none transition focus:border-sun/70" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold text-white/75">Password</span>
              <input autoComplete={isRegister ? 'new-password' : 'current-password'} className="h-12 w-full rounded-xl border border-white/10 bg-void/60 px-4 text-white outline-none transition focus:border-sun/70" minLength={8} onChange={(event) => setPassword(event.target.value)} required type="password" value={password} />
            </label>
            {isRegister && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-bold text-white/75">Confirm password</span>
                <input autoComplete="new-password" className="h-12 w-full rounded-xl border border-white/10 bg-void/60 px-4 text-white outline-none transition focus:border-sun/70" minLength={8} onChange={(event) => setConfirmation(event.target.value)} required type="password" value={confirmation} />
              </label>
            )}

            {error && <p aria-live="polite" className="rounded-lg border border-rose-300/20 bg-rose-400/10 p-3 text-sm text-rose-100">{error}</p>}

            <button className="flex h-12 w-full items-center justify-center rounded-xl bg-sun px-4 font-extrabold text-ink transition hover:bg-yellow-200 disabled:cursor-not-allowed disabled:opacity-60" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-white/55">
            {isRegister ? 'Already have an account?' : 'New to kaunoGames?'}{' '}
            <Link className="font-bold text-sun hover:text-yellow-200" to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

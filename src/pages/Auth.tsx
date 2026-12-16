import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, ShieldCheck, Wallet } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useStore } from '../store/useStore'

type AuthMode = 'signin' | 'signup'

export function AuthPage() {
  const navigate = useNavigate()
  const session = useStore((state) => state.session)
  const [mode, setMode] = useState<AuthMode>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const oauthError = params.get('error_description') || params.get('error')
    if (oauthError) {
      setError(decodeURIComponent(oauthError.replace(/\+/g, ' ')))
      params.delete('error')
      params.delete('error_code')
      params.delete('error_description')
      const query = params.toString()
      window.history.replaceState({}, document.title, `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`)
    }
  }, [])

  if (session?.user && !session.user.is_anonymous) return <Navigate to="/" replace />

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setNotice('')
    setLoading(true)
    try {
      if (session?.user?.is_anonymous) {
        const { data, error: updateError } = await supabase.auth.updateUser({ email: email.trim(), password })
        if (updateError) throw updateError
        setNotice(data.user?.email_confirmed_at
          ? 'Your workspace is now connected to your email and password.'
          : 'Check your inbox to confirm your email. Your existing workspace data will stay connected.')
        return
      }

      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        })
        if (signUpError) throw signUpError
        if (data.session) navigate('/', { replace: true })
        else setNotice('Account created. Check your email to confirm your address, then sign in.')
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (signInError) throw signInError
        navigate('/', { replace: true })
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setError('')
    setNotice('')
    setGoogleLoading(true)
    try {
      const options = { redirectTo: window.location.origin }
      const result = session?.user?.is_anonymous
        ? await supabase.auth.linkIdentity({ provider: 'google', options })
        : await supabase.auth.signInWithOAuth({ provider: 'google', options })
      if (result.error) throw result.error
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Google sign-in could not start.')
      setGoogleLoading(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070b0a] text-white">
      <div className="bg-glow" aria-hidden="true" />
      <div className="bg-grid fixed inset-0 pointer-events-none z-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[1.05fr_.95fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[.06] px-12 py-10 lg:flex xl:px-20">
          <a href="/" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl border border-green-300/20 bg-green-300/10 text-green-300"><Wallet className="h-5 w-5" /></span>
            <span className="text-xl font-black tracking-tight">MoneyFlow<span className="text-green-300">.</span></span>
          </a>
          <div className="relative max-w-xl py-16">
            <div className="absolute -left-16 -top-24 h-80 w-80 rounded-full bg-green-400/[.08] blur-[90px]" />
            <div className="relative mb-8 grid h-24 w-24 place-items-center rounded-[30px] border border-green-300/20 bg-gradient-to-br from-green-300/20 to-green-900/10 shadow-[0_0_80px_rgba(32,214,154,.12)]">
              <Wallet className="h-11 w-11 text-green-200" />
            </div>
            <p className="mb-5 text-xs font-bold uppercase tracking-[.32em] text-green-300">Your financial command center</p>
            <h1 className="text-5xl font-black leading-[1.12] tracking-tight xl:text-6xl">Clarity for every <span className="text-green-300">pound.</span></h1>
            <p className="mt-7 max-w-md text-base leading-8 text-[#91a69a]">A calmer way to track your money, understand your habits, and stay focused on what matters.</p>
            <div className="mt-10 flex items-center gap-3 text-sm text-[#91a69a]"><ShieldCheck className="h-5 w-5 text-green-300" /> Private by design. Yours to control.</div>
          </div>
          <p className="text-xs tracking-wide text-[#61756a]">MONEYFLOW · PERSONAL FINANCE</p>
          <div className="pointer-events-none absolute -bottom-28 -right-28 h-[420px] w-[420px] rounded-full border border-green-300/[.08]" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 h-[300px] w-[300px] rounded-full border border-green-300/[.08]" />
        </section>

        <section className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full max-w-[440px]">
            <a href="/" className="mb-12 flex items-center justify-center gap-3 lg:hidden">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-green-300/20 bg-green-300/10 text-green-300"><Wallet className="h-5 w-5" /></span>
              <span className="text-lg font-black">MoneyFlow<span className="text-green-300">.</span></span>
            </a>
            <div className="mb-8">
              <p className="mb-3 text-xs font-bold uppercase tracking-[.25em] text-green-300">{session?.user?.is_anonymous ? 'Secure your workspace' : 'Welcome to MoneyFlow'}</p>
              <h2 className="text-3xl font-black tracking-tight sm:text-4xl">{session?.user?.is_anonymous ? 'Keep your progress.' : mode === 'signup' ? 'Create your account.' : 'Welcome back.'}</h2>
              <p className="mt-3 text-sm leading-7 text-[#91a69a]">{session?.user?.is_anonymous ? 'Connect this private workspace to your email or Google account. Your saved transactions and goals stay with you.' : mode === 'signup' ? 'Start with a secure account for your personal finances.' : 'Sign in to continue to your personal finance workspace.'}</p>
            </div>

            {!session?.user?.is_anonymous && (
              <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/[.08] bg-white/[.025] p-1">
                <button type="button" onClick={() => { setMode('signup'); setError(''); setNotice('') }} className={`rounded-lg px-4 py-3 text-sm font-bold transition ${mode === 'signup' ? 'bg-green-300 text-[#06110c] shadow-lg shadow-green-400/10' : 'text-[#91a69a] hover:text-white'}`}>Create account</button>
                <button type="button" onClick={() => { setMode('signin'); setError(''); setNotice('') }} className={`rounded-lg px-4 py-3 text-sm font-bold transition ${mode === 'signin' ? 'bg-green-300 text-[#06110c] shadow-lg shadow-green-400/10' : 'text-[#91a69a] hover:text-white'}`}>Sign in</button>
              </div>
            )}

            <button type="button" onClick={handleGoogle} disabled={googleLoading || loading} className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/[.12] bg-white/[.04] px-5 py-3.5 text-sm font-bold text-white transition hover:border-green-300/35 hover:bg-white/[.07] disabled:cursor-not-allowed disabled:opacity-50">
              <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.02 46.98 31.92 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z" transform="translate(1)"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.45-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>
              {googleLoading ? 'Connecting to Google…' : 'Continue with Google'}
            </button>

            <div className="my-6 flex items-center gap-4"><span className="h-px flex-1 bg-white/[.08]" /><span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#61756a]">or continue with email</span><span className="h-px flex-1 bg-white/[.08]" /></div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-xs font-bold tracking-wide text-[#c2d0c7]">Email address</span>
                <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" className="input-field" />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold tracking-wide text-[#c2d0c7]">Password</span>
                <span className="relative block"><input type={showPassword ? 'text' : 'password'} required minLength={6} autoComplete={session?.user?.is_anonymous || mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === 'signin' ? 'Enter your password' : 'At least 6 characters'} className="input-field password-input" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#61756a] hover:text-white" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span>
              </label>
              {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm leading-6 text-red-300">{error}</p>}
              {notice && <p role="status" className="rounded-xl border border-green-400/20 bg-green-400/10 px-4 py-3 text-sm leading-6 text-green-200">{notice}</p>}
              <button type="submit" disabled={loading || googleLoading} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5af0ba] to-[#20b982] px-5 py-4 text-sm font-black text-[#04130c] shadow-[0_12px_30px_rgba(32,214,154,.16)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(32,214,154,.25)] disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? 'Please wait…' : session?.user?.is_anonymous ? 'Secure my workspace' : mode === 'signup' ? 'Create account' : 'Sign in'}
                {!loading && <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />}
              </button>
            </form>
            <p className="mt-8 text-center text-[11px] leading-6 text-[#61756a]">Your financial information is private and protected by your account.</p>
          </div>
        </section>
      </div>
    </main>
  )
}

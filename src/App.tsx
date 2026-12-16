import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useStore } from './store/useStore'
import { supabase } from './lib/supabase'
import { Dashboard } from './pages/Dashboard'
import { TransactionsPage } from './pages/Transactions'
import { GoalsPage } from './pages/Goals'
import { SettingsPage } from './pages/Settings'
import { AuthPage } from './pages/Auth'
import { Loader2 } from 'lucide-react'

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center relative">
      <div className="bg-glow" aria-hidden="true" />
      <div className="bg-grid fixed inset-0 pointer-events-none z-0" aria-hidden="true" />
      <div className="relative z-10 text-center">
        <div className="coin-mark mx-auto mb-5 h-12 w-12 rounded-full border-[4px] border-[#d8bd83] bg-[radial-gradient(circle_at_30%_25%,#fff0c7,#c69d55_58%,#60451e)] shadow-[0_0_35px_rgba(199,168,106,.3)]"/>
        <h1 className="text-3xl font-black text-gold-400 drop-shadow-[0_0_30px_rgba(245,197,66,0.4)] mb-2">
          MoneyFlow
        </h1>
        <p className="text-text-muted">Preparing your private workspace...</p>
        <Loader2 className="w-8 h-8 mx-auto mt-4 text-gold-400 animate-spin" />
      </div>
    </div>
  )
}

function App() {
  const { setSession, setUser, fetchTransactions, fetchGoals, session } = useStore()
  const [isLoading, setIsLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)
  const isAuthenticated = Boolean(session?.user && !session.user.is_anonymous)

  useEffect(() => {
    const savedAccent = localStorage.getItem('moneyflow-accent') || 'emerald'
    const palettes: Record<string, { main: string; light: string; dark: string; border: string }> = {
      emerald: { main: '#20d69a', light: '#5af0ba', dark: '#0e9c70', border: '#20352b' },
      ocean: { main: '#38bdf8', light: '#7dd3fc', dark: '#0284c7', border: '#1e3a50' },
      violet: { main: '#a78bfa', light: '#c4b5fd', dark: '#7c3aed', border: '#382b55' },
      amber: { main: '#fbbf24', light: '#fcd34d', dark: '#d97706', border: '#4a3920' },
      rose: { main: '#fb7185', light: '#fda4af', dark: '#e11d48', border: '#4b2933' },
    }
    const palette = palettes[savedAccent] || palettes.emerald
    const root = document.documentElement
    root.style.setProperty('--color-green', palette.main)
    root.style.setProperty('--color-green-300', palette.light)
    root.style.setProperty('--color-green-400', palette.light)
    root.style.setProperty('--color-green-500', palette.main)
    root.style.setProperty('--color-green-600', palette.dark)
    root.style.setProperty('--color-border', palette.border)
    root.style.setProperty('--color-border-light', palette.dark)
    let isMounted = true

    const applySession = (session: Awaited<ReturnType<typeof supabase.auth.getSession>>['data']['session']) => {
      if (!session || !isMounted) return

      setSession(session)
      setUser({
        id: session.user.id,
        full_name: session.user.user_metadata?.full_name || 'Personal Workspace',
        avatar_url: session.user.user_metadata?.avatar_url,
        currency: 'EGP',
        created_at: session.user.created_at,
      })
      if (currentSession.user.is_anonymous) {
        useStore.setState({ transactions: [], goals: [] })
        return
      }

      // Defer data requests until after the auth callback releases Supabase's auth lock.
      window.setTimeout(() => {
        if (isMounted) {
          void fetchTransactions()
          void fetchGoals()
        }
      }, 0)
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') && session) {
        applySession(session)
      } else if (event === 'SIGNED_OUT') {
        setSession(null)
        setUser(null)
        useStore.setState({ transactions: [], goals: [] })
      }
    })

    const initialize = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError

        if (session) {
          applySession(session)
        } else {
          setSession(null)
          setUser(null)
          useStore.setState({ transactions: [], goals: [] })
        }
      } catch (error) {
        console.error('Unable to initialize MoneyFlow session:', error)
        if (isMounted) {
          setAuthError('Unable to initialize your workspace. Check your Supabase environment variables and try again.')
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void initialize()

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [setSession, setUser, fetchTransactions, fetchGoals])

  if (isLoading) return <LoadingScreen />

  if (authError) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center p-6">
        <div className="max-w-md text-center relative z-10">
          <div className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-full border border-red-300/20 bg-red-400/10 text-red-300">!</div>
          <h1 className="text-2xl font-bold text-text mb-3">MoneyFlow could not start</h1>
          <p className="text-text-muted leading-8">{authError}</p>
        </div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={isAuthenticated ? <Navigate to="/" replace /> : <AuthPage />} />
        <Route path="/" element={isAuthenticated ? <Dashboard /> : <Navigate to="/auth" replace />} />
        <Route path="/transactions" element={isAuthenticated ? <TransactionsPage /> : <Navigate to="/auth" replace />} />
        <Route path="/goals" element={isAuthenticated ? <GoalsPage /> : <Navigate to="/auth" replace />} />
        <Route path="/settings" element={isAuthenticated ? <SettingsPage /> : <Navigate to="/auth" replace />} />
        <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/auth"} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

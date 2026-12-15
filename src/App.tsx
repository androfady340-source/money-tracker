import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useStore } from './store/useStore'
import { supabase } from './lib/supabase'
import { Dashboard } from './pages/Dashboard'
import { TransactionsPage } from './pages/Transactions'
import { GoalsPage } from './pages/Goals'
import { SettingsPage } from './pages/Settings'
import { AuthPage } from './pages/Auth'
import { Loader2 } from 'lucide-react'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { session } = useStore()
  const location = useLocation()

  if (!session) {
    return <Navigate to="/auth" replace state={{ from: location }} />
  }

  return <>{children}</>
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { session } = useStore()

  if (session) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center relative">
      <div className="bg-glow" aria-hidden="true" />
      <div className="bg-grid fixed inset-0 pointer-events-none z-0" aria-hidden="true" />
      <div className="relative z-10 text-center">
        <div className="text-5xl mb-4 animate-bounce">💰</div>
        <h1 className="text-3xl font-black text-gold-400 drop-shadow-[0_0_30px_rgba(245,197,66,0.4)] mb-2">
          MoneyFlow
        </h1>
        <p className="text-text-muted">جاري التحميل...</p>
        <Loader2 className="w-8 h-8 mx-auto mt-4 text-gold-400 animate-spin" />
      </div>
    </div>
  )
}

function App() {
  const { setSession, setUser, fetchTransactions, fetchGoals } = useStore()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setSession(session)
        setUser({
          id: session.user.id,
          full_name: session.user.user_metadata?.full_name,
          avatar_url: session.user.user_metadata?.avatar_url,
          currency: 'EGP',
          created_at: session.user.created_at,
        })
        fetchTransactions()
        fetchGoals()
      }
      setIsLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        setSession(session)
        setUser({
          id: session.user.id,
          full_name: session.user.user_metadata?.full_name,
          avatar_url: session.user.user_metadata?.avatar_url,
          currency: 'EGP',
          created_at: session.user.created_at,
        })
        fetchTransactions()
        fetchGoals()
      } else if (event === 'SIGNED_OUT') {
        setSession(null)
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [setSession, setUser, fetchTransactions, fetchGoals])

  if (isLoading) {
    return <LoadingScreen />
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/auth" element={
          <PublicRoute>
            <AuthPage />
          </PublicRoute>
        } />

        {/* Protected Routes */}
        <Route path="/" element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        } />
        <Route path="/transactions" element={
          <PrivateRoute>
            <TransactionsPage />
          </PrivateRoute>
        } />
        <Route path="/goals" element={
          <PrivateRoute>
            <GoalsPage />
          </PrivateRoute>
        } />
        <Route path="/settings" element={
          <PrivateRoute>
            <SettingsPage />
          </PrivateRoute>
        } />

        {/* Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
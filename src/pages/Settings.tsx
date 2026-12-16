'use client'

import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'
import { Link } from 'react-router-dom'
import { Navbar } from '../components/Layout/Navbar'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Shield, Palette, Database, User, Trash2, LogOut, UserRoundPlus } from 'lucide-react'
import { cn } from '../lib/utils'

export function SettingsPage() {
  const { user, session, setUser, transactions, goals } = useStore()
  const [saveError, setSaveError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'security' | 'data'>('profile')
  const [currency, setCurrency] = useState(() => localStorage.getItem('moneyflow-currency') || user?.currency || 'EGP')
  const [accentTheme, setAccentTheme] = useState(() => localStorage.getItem('moneyflow-accent') || 'emerald')
  useEffect(() => {
    const palettes: Record<string, { main: string; light: string; dark: string; border: string }> = {
      emerald: { main: '#20d69a', light: '#5af0ba', dark: '#0e9c70', border: '#20352b' },
      ocean: { main: '#38bdf8', light: '#7dd3fc', dark: '#0284c7', border: '#1e3a50' },
      violet: { main: '#a78bfa', light: '#c4b5fd', dark: '#7c3aed', border: '#382b55' },
      amber: { main: '#fbbf24', light: '#fcd34d', dark: '#d97706', border: '#4a3920' },
      rose: { main: '#fb7185', light: '#fda4af', dark: '#e11d48', border: '#4b2933' },
    }
    const palette = palettes[accentTheme] || palettes.emerald
    const root = document.documentElement
    root.style.setProperty('--color-green', palette.main)
    root.style.setProperty('--color-green-300', palette.light)
    root.style.setProperty('--color-green-400', palette.light)
    root.style.setProperty('--color-green-500', palette.main)
    root.style.setProperty('--color-green-600', palette.dark)
    root.style.setProperty('--color-border', palette.border)
    root.style.setProperty('--color-border-light', palette.dark)
    localStorage.setItem('moneyflow-accent', accentTheme)
  }, [accentTheme])
  const [saving, setSaving] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { supabase } = await import('../lib/supabase')
      const { error } = await supabase
        .from('profiles')
        .update({ currency })
        .eq('id', session?.user?.id)
      if (error) throw error
      if (user) setUser({ ...user, currency })
      localStorage.setItem('moneyflow-currency', currency)
      setSaveError(null)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to save your preferences.')
    } finally {
      setSaving(false)
    }
  }

  const handleClearData = async () => {
    if (!session?.user?.id) return
    const confirmed = window.confirm('Permanently delete all transactions and savings goals? This cannot be undone.')
    if (!confirmed) return
    try {
      const { supabase } = await import('../lib/supabase')
      const [transactionResult, goalResult] = await Promise.all([
        supabase.from('transactions').delete().eq('user_id', session.user.id),
        supabase.from('savings_goals').delete().eq('user_id', session.user.id),
      ])
      if (transactionResult.error) throw transactionResult.error
      if (goalResult.error) throw goalResult.error
      useStore.setState({ transactions: [], goals: [] })
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to clear your data.')
    }
  }

  const handleExportData = async () => {
    const { transactions, goals } = useStore.getState()
    const data = {
      transactions,
      goals,
      exportDate: new Date().toISOString(),
      version: '1.0',
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `moneyflow-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'preferences', label: 'Appearance', icon: Palette },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'data', label: 'Data', icon: Database },
  ]

  return (
    <div className="min-h-screen bg-bg">
      <div className="bg-glow" aria-hidden="true" />
      <div className="bg-grid fixed inset-0 pointer-events-none z-0" aria-hidden="true" />

      <Navbar />

      <main className="pt-20 pb-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-8 card-entrance">
          <h1 className="text-3xl md:text-4xl font-black text-text mb-2">Settings</h1>
          <p className="text-text-muted">Customize your MoneyFlow experience</p>
        </div>

        {/* Tabs */}
        <div className="mb-6 card-entrance stagger-1">
          <div className="grid grid-cols-2 gap-1 bg-surface rounded-xl p-1 border border-border sm:flex" role="tablist">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`${tab.id}-panel`}
                  id={`${tab.id}-tab`}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'text-bg bg-gradient-to-r from-gold-500 to-gold-600 shadow-[0_2px_8px_rgba(245,197,66,0.3)]'
                      : 'text-text-muted hover:text-text hover:bg-surface-hover'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Tab Panels */}
        {/* Profile */}
        <div role="tabpanel" id="profile-panel" aria-labelledby="profile-tab" className="card-entrance stagger-2" style={{ display: activeTab === 'profile' ? 'block' : 'none' }}>
          <Card className="glass" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-gold-400" />
                Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-5">
                {saveError && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">{saveError}</p>}
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center font-bold text-bg text-3xl flex-shrink-0">
                    {user?.full_name?.[0]?.toUpperCase() || 'M'}
                  </div>
                  <div>
                    <p className="text-xl font-semibold text-text">{user?.full_name || 'User'}</p>
                    <p className="text-text-muted text-sm">{session?.user?.is_anonymous ? 'Private guest workspace' : session?.user?.email || 'Signed-in account'}</p>
                    <p className="text-xs text-text-dim mt-1">Workspace created {user ? new Date(user.created_at).toLocaleDateString('en-US') : 'Unknown'}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border">
                  <label className="block">
                    <span className="block text-sm font-medium text-text-muted mb-2">Preferred Currency</span>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full px-4 py-3 bg-surface border border-border rounded-xl text-text transition-all duration-200 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20 hover:border-border-light"
                    >
                      <option value="EGP">Egyptian Pound (EGP)</option>
                      <option value="USD">US Dollar (USD)</option>
                      <option value="SAR">Saudi Riyal (SAR)</option>
                      <option value="AED">UAE Dirham (AED)</option>
                      <option value="EUR">Euro (EUR)</option>
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button type="submit" variant="primary" loading={saving} className="w-full sm:w-auto">
                    Save Changes
                  </Button>
                  {session?.user?.is_anonymous ? (
                    <Link to="/auth" className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-300/25 bg-green-300/10 px-5 py-3 text-sm font-bold text-green-200 transition hover:bg-green-300/15">
                      <UserRoundPlus className="h-4 w-4" /> Create account
                    </Link>
                  ) : (
                    <Button type="button" variant="secondary" loading={signingOut} className="w-full sm:w-auto" onClick={async () => {
                      setSigningOut(true)
                      const { supabase } = await import('../lib/supabase')
                      const { error } = await supabase.auth.signOut()
                      if (error) window.alert(error.message)
                      setSigningOut(false)
                    }}>
                      <LogOut className="mr-2 h-4 w-4" /> Sign out
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Preferences */}
        <div role="tabpanel" id="preferences-panel" aria-labelledby="preferences-tab" className="card-entrance stagger-2 hidden" style={{ display: activeTab === 'preferences' ? 'block' : 'none' }}>
          <Card className="glass" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-gold-400" />
                Appearance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4 rounded-xl border border-border bg-surface/50 p-4">
                <div>
                  <p className="font-semibold text-text">Accent Color</p>
                  <p className="mt-1 text-sm text-text-muted">Choose the color used across highlights, controls, and data visualizations.</p>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {[
                    { id: 'emerald', label: 'Emerald', color: '#20d69a' },
                    { id: 'ocean', label: 'Ocean', color: '#38bdf8' },
                    { id: 'violet', label: 'Violet', color: '#a78bfa' },
                    { id: 'amber', label: 'Amber', color: '#fbbf24' },
                    { id: 'rose', label: 'Rose', color: '#fb7185' },
                  ].map((item) => (
                    <button key={item.id} type="button" onClick={() => setAccentTheme(item.id)} aria-pressed={accentTheme === item.id}
                      className={cn('flex items-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition', accentTheme === item.id ? 'border-white/40 bg-white/10 text-white' : 'border-border text-text-muted hover:bg-white/5')}>
                      <span className="h-4 w-4 rounded-full ring-2 ring-white/15" style={{ background: item.color }} />
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-border bg-surface/50 p-4">
                <p className="font-semibold text-text">Currency</p>
                <p className="mt-1 text-sm text-text-muted">Set the currency used for amounts throughout the workspace.</p>
                <select value={currency} onChange={(event) => setCurrency(event.target.value)} className="input-field mt-3 max-w-sm">
                  <option value="EGP">Egyptian Pound (EGP)</option>
                  <option value="USD">US Dollar (USD)</option>
                  <option value="SAR">Saudi Riyal (SAR)</option>
                  <option value="AED">UAE Dirham (AED)</option>
                  <option value="EUR">Euro (EUR)</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Security */}
        <div role="tabpanel" id="security-panel" aria-labelledby="security-tab" className="card-entrance stagger-2 hidden" style={{ display: activeTab === 'security' ? 'block' : 'none' }}>
          <Card className="glass" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-gold-400" />
                Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-surface/50 rounded-xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                      <Shield className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="font-medium text-text">Two-factor authentication (2FA)</p>
                      <p className="text-sm text-text-muted">An additional layer of account security</p>
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" disabled>Coming soon</Button>
                </div>
              </div>

              <div className="p-4 bg-surface/50 rounded-xl border border-green-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <p className="font-medium text-text">{session?.user?.is_anonymous ? 'Guest workspace' : 'Account security'}</p>
                    <p className="text-sm text-text-muted">{session?.user?.is_anonymous ? 'Your current workspace is stored privately on this device session. Create an account to keep access across devices.' : 'Your workspace is connected to your signed-in account.'}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Data */}
        <div role="tabpanel" id="data-panel" aria-labelledby="data-tab" className="card-entrance stagger-2 hidden" style={{ display: activeTab === 'data' ? 'block' : 'none' }}>
          <Card className="glass" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5 text-gold-400" />
                Data Management
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-surface/50 rounded-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                      <Database className="w-5 h-5 text-green-400" />
                    </div>
                    <div>
                      <p className="font-medium text-text">Export Data</p>
                      <p className="text-sm text-text-muted">Download a backup of your transactions and goals (JSON)</p>
                    </div>
                  </div>
                  <Button variant="primary" onClick={handleExportData}>
                    Export Backup
                  </Button>
                </div>
              </div>

              <div className="p-4 bg-surface/50 rounded-xl border border-red-500/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                      <Database className="w-5 h-5 text-red-400" />
                    </div>
                    <div>
                      <p className="font-medium text-text">Clear All Data</p>
                      <p className="text-sm text-text-muted">Permanently delete all transactions and savings goals. This cannot be undone.</p>
                    </div>
                  </div>
                  <Button variant="danger" size="sm" onClick={handleClearData}><Trash2 className="mr-2 h-4 w-4"/>Clear Data</Button>
                </div>
              </div>

              <div className="p-4 bg-surface/30 rounded-xl text-sm text-text-muted">
                <p className="font-medium text-text mb-2">Storage Overview</p>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-surface rounded-xl">
                    <p className="text-2xl font-black text-gold-400">{transactions.length}</p>
                    <p className="text-xs">Transactions</p>
                  </div>
                  <div className="p-3 bg-surface rounded-xl">
                    <p className="text-2xl font-black text-green-400">{goals.length}</p>
                    <p className="text-xs">Goals</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
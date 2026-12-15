'use client'

import { useState } from 'react'
import { useStore } from '../store/useStore'
import { Navbar } from '../components/Layout/Navbar'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Bell, Shield, Palette, Database, LogOut, Moon, User } from 'lucide-react'
import { cn } from '../lib/utils'

export function SettingsPage() {
  const { user, session, setUser } = useStore()
  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'security' | 'data'>('profile')
  const [currency, setCurrency] = useState(user?.currency || 'EGP')
  const [darkMode, setDarkMode] = useState(true)
  const [notifications, setNotifications] = useState(true)
  const [saving, setSaving] = useState(false)

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { supabase } = await import('../lib/supabase')
      const { error } = await supabase
        .from('profiles')
        .update({ currency })
        .eq('id', session?.user?.id)
      if (!error && user) {
        setUser({ ...user, currency })
      }
    } finally {
      setSaving(false)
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

  const handleSignOut = async () => {
    const { supabase } = await import('../lib/supabase')
    await supabase.auth.signOut()
    useStore.getState().setSession(null)
    useStore.getState().setUser(null)
  }

  const tabs = [
    { id: 'profile', label: 'الملف الشخصي', icon: User },
    { id: 'preferences', label: 'التفضيلات', icon: Palette },
    { id: 'security', label: 'الأمان', icon: Shield },
    { id: 'data', label: 'البيانات', icon: Database },
  ]

  return (
    <div className="min-h-screen bg-bg">
      <div className="bg-glow" aria-hidden="true" />
      <div className="bg-grid fixed inset-0 pointer-events-none z-0" aria-hidden="true" />

      <Navbar />

      <main className="pt-20 pb-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-8 card-entrance">
          <h1 className="text-3xl md:text-4xl font-black text-text mb-2">الإعدادات</h1>
          <p className="text-text-muted">تخصيص التطبيق حسب احتياجاتك</p>
        </div>

        {/* Tabs */}
        <div className="mb-6 card-entrance stagger-1">
          <div className="flex gap-1 bg-surface rounded-xl p-1 border border-border" role="tablist">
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
        <div role="tabpanel" id="profile-panel" aria-labelledby="profile-tab" className="card-entrance stagger-2">
          <Card className="glass" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-gold-400" />
                الملف الشخصي
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center font-bold text-bg text-3xl flex-shrink-0">
                    {user?.full_name?.[0]?.toUpperCase() || 'م'}
                  </div>
                  <div>
                    <p className="text-xl font-semibold text-text">{user?.full_name || 'مستخدم'}</p>
                    <p className="text-text-muted text-sm">{session?.user?.email}</p>
                    <p className="text-xs text-text-dim mt-1">عضو منذ {user ? new Date(user.created_at).toLocaleDateString('ar-EG') : 'غير معروف'}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border">
                  <Input
                    label="العملة المفضلة"
                    type="select"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option value="EGP">الجنيه المصري (EGP)</option>
                    <option value="USD">الدولار الأمريكي (USD)</option>
                    <option value="SAR">الريال السعودي (SAR)</option>
                    <option value="AED">الدرهم الإماراتي (AED)</option>
                    <option value="EUR">اليورو (EUR)</option>
                  </Input>
                </div>

                <Button type="submit" variant="primary" loading={saving} className="w-full sm:w-auto">
                  حفظ التغييرات
                </Button>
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
                التفضيلات
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-surface/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gold-500/20 flex items-center justify-center">
                    <Moon className="w-5 h-5 text-gold-400" />
                  </div>
                  <div>
                    <p className="font-medium text-text">الوضع الداكن</p>
                    <p className="text-sm text-text-muted">تفعيل المظهر الداكن للتطبيق</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={darkMode}
                    onChange={(e) => {
                      setDarkMode(e.target.checked)
                      document.documentElement.classList.toggle('dark', e.target.checked)
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-border peer-focus:ring-2 peer-focus:ring-gold-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold-500"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-surface/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                    <Bell className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <p className="font-medium text-text">الإشعارات</p>
                    <p className="text-sm text-text-muted">تلقي تنبيهات للمعاملات والأهداف</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={(e) => setNotifications(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-border peer-focus:ring-2 peer-focus:ring-gold-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                </label>
              </div>

              <div className="p-4 bg-surface/50 rounded-xl">
                <p className="font-medium text-text mb-3">لغة التطبيق</p>
                <select
                  className="w-full bg-surface border border-border rounded-xl px-4 py-2.5 text-text focus:outline-none focus:border-gold-500"
                >
                  <option value="ar">العربية</option>
                  <option value="en">English</option>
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
                الأمان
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
                      <p className="font-medium text-text">المصادقة الثنائية (2FA)</p>
                      <p className="text-sm text-text-muted">طبقة أمان إضافية لحسابك</p>
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" disabled>قريباً</Button>
                </div>
              </div>

              <div className="p-4 bg-surface/50 rounded-xl border border-red-500/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                      <LogOut className="w-5 h-5 text-red-400" />
                    </div>
                    <div>
                      <p className="font-medium text-text">تسجيل الخروج من جميع الأجهزة</p>
                      <p className="text-sm text-text-muted">إلغاء جميع الجلسات النشطة</p>
                    </div>
                  </div>
                  <Button variant="danger" size="sm" onClick={handleSignOut}>
                    تسجيل خروج شامل
                  </Button>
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
                إدارة البيانات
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
                      <p className="font-medium text-text">تصدير البيانات</p>
                      <p className="text-sm text-text-muted">تحميل نسخة احتياطية من جميع بياناتك (JSON)</p>
                    </div>
                  </div>
                  <Button variant="primary" onClick={handleExportData}>
                    تصدير الآن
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
                      <p className="font-medium text-text">مسح جميع البيانات</p>
                      <p className="text-sm text-text-muted">حذف دائم لجميع المعاملات والأهداف (لا يمكن التراجع)</p>
                    </div>
                  </div>
                  <Button variant="danger" size="sm" disabled>قريباً</Button>
                </div>
              </div>

              <div className="p-4 bg-surface/30 rounded-xl text-sm text-text-muted">
                <p className="font-medium text-text mb-2">معلومات التخزين</p>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-surface rounded-xl">
                    <p className="text-2xl font-black text-gold-400">{useStore.getState().transactions.length}</p>
                    <p className="text-xs">معاملة</p>
                  </div>
                  <div className="p-3 bg-surface rounded-xl">
                    <p className="text-2xl font-black text-green-400">{useStore.getState().goals.length}</p>
                    <p className="text-xs">هدف</p>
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
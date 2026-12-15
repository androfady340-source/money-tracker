'use client'

import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Wallet, BarChart3, Target, Settings, Menu, X, Moon, Sun, LogOut, User } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Button } from '../ui/Button'
import { cn } from '../../lib/utils'

const NAV_ITEMS = [
  { path: '/', label: 'الرئيسية', icon: Wallet },
  { path: '/transactions', label: 'المعاملات', icon: BarChart3 },
  { path: '/goals', label: 'الأهداف', icon: Target },
  { path: '/settings', label: 'الإعدادات', icon: Settings },
]

export function Navbar() {
  const location = useLocation()
  const { user, session, setSession } = useStore()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isDark, setIsDark] = useState(true)

  const handleSignOut = async () => {
    const { supabase } = await import('../../lib/supabase')
    await supabase.auth.signOut()
    setSession(null)
  }

  return (
    <>
      {/* Mobile menu backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <nav
        className={cn(
          'fixed top-0 left-0 right-0 z-50 glass border-b border-border',
          'transition-all duration-300'
        )}
        role="navigation"
        aria-label="التنقل الرئيسي"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-18">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 text-xl font-black text-gold-400 drop-shadow-[0_0_20px_rgba(245,197,66,0.4)]">
              <span className="text-2xl">💰</span>
              <span className="hidden sm:block">MoneyFlow</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative',
                      isActive
                        ? 'text-gold-400 bg-gold-500/10'
                        : 'text-text-muted hover:text-text hover:bg-surface-hover'
                    )}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-1 bg-gold-500 rounded-full" />
                    )}
                  </Link>
                )
              })}
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-2">
              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsDark(!isDark)
                  document.documentElement.classList.toggle('dark')
                }}
                className="lg:hidden p-2"
                aria-label={isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>

              {/* User Menu / Auth */}
              {session?.user ? (
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="hidden lg:flex items-center gap-2 px-3 py-2"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center font-bold text-bg text-sm">
                      {user?.full_name?.[0]?.toUpperCase() || 'م'}
                    </div>
                    <span className="hidden sm:block font-medium text-text">{user?.full_name || 'مستخدم'}</span>
                  </Button>

                  {/* Dropdown Menu */}
                  <div
                    className={cn(
                      'absolute right-0 top-full mt-2 w-48 glass rounded-xl border border-border py-2 shadow-elevated',
                      'animate-in zoom-in-95 fade-in'
                    )}
                  >
                    <div className="px-4 py-3 border-b border-border">
                      <p className="font-medium text-text text-sm">{user?.full_name || 'مستخدم'}</p>
                      <p className="text-xs text-text-muted truncate">{session.user.email}</p>
                    </div>
                    <Link
                      to="/settings"
                      className="flex items-center gap-3 px-4 py-2.5 text-text hover:bg-surface-hover transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <User className="w-5 h-5 text-text-muted" />
                      الإعدادات
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut className="w-5 h-5" />
                      تسجيل الخروج
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/auth">
                    <Button variant="ghost" size="sm">تسجيل الدخول</Button>
                  </Link>
                  <Link to="/auth?mode=signup">
                    <Button variant="primary" size="sm">إنشاء حساب</Button>
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2"
                aria-label={isMobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          <div
            className={cn(
              'lg:hidden overflow-hidden transition-all duration-300',
              isMobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            )}
          >
            <div className="py-4 space-y-1 border-t border-border">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-all duration-200',
                      isActive
                        ? 'text-gold-400 bg-gold-500/10'
                        : 'text-text-muted hover:text-text hover:bg-surface-hover'
                    )}
                  >
                    <Icon className="w-6 h-6" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}

              <div className="pt-4 border-t border-border flex items-center justify-between px-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsDark(!isDark)
                    document.documentElement.classList.toggle('dark')
                  }}
                  className="flex-1 justify-start"
                >
                  {isDark ? <Sun className="w-5 h-5 mr-2" /> : <Moon className="w-5 h-5 mr-2" />}
                  {isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}
                </Button>
              </div>

              {session?.user ? (
                <div className="px-4 pb-4">
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    تسجيل الخروج
                  </button>
                </div>
              ) : (
                <div className="px-4 pb-4 space-y-2">
                  <Link to="/auth" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="secondary" className="w-100 justify-center">تسجيل الدخول</Button>
                  </Link>
                  <Link to="/auth?mode=signup" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="primary" className="w-100 justify-center">إنشاء حساب</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  )
}
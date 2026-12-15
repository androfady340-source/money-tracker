'use client'

import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Wallet, BarChart3, Target, Settings, Menu, X, Moon, Sun } from 'lucide-react'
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isDark, setIsDark] = useState(true)

  const toggleTheme = () => {
    setIsDark((current) => {
      document.documentElement.classList.toggle('dark', !current)
      return !current
    })
  }

  return (
    <>
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <nav
        className="fixed top-0 left-0 right-0 z-50 glass border-b border-border transition-all duration-300"
        role="navigation"
        aria-label="التنقل الرئيسي"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-18">
            <Link to="/" className="flex items-center gap-2 text-xl font-black text-gold-400 drop-shadow-[0_0_20px_rgba(245,197,66,0.4)]">
              <span className="text-2xl">💰</span>
              <span className="hidden sm:block">MoneyFlow</span>
            </Link>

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
                    {isActive && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-1 bg-gold-500 rounded-full" />}
                  </Link>
                )
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-xl bg-gold-500/10 text-gold-400 text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-green-400" />
                مساحتك المالية
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="p-2"
                aria-label={isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>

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

          <div className={cn(
            'lg:hidden overflow-hidden transition-all duration-300',
            isMobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
          )}>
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
              <div className="pt-4 border-t border-border px-4">
                <Button variant="ghost" size="sm" onClick={toggleTheme} className="w-full justify-start">
                  {isDark ? <Sun className="w-5 h-5 mr-2" /> : <Moon className="w-5 h-5 mr-2" />}
                  {isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </>
  )
}

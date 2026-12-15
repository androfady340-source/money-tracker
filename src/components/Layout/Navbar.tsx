import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Wallet, ArrowLeftRight, Target, Settings, Menu, X, Sun, Moon } from 'lucide-react'
import { Button } from '../ui/Button'
import { cn } from '../../lib/utils'

const NAV_ITEMS = [
  { path: '/', label: 'نظرة عامة', icon: Wallet },
  { path: '/transactions', label: 'الحركات المالية', icon: ArrowLeftRight },
  { path: '/goals', label: 'أهداف الادخار', icon: Target },
  { path: '/settings', label: 'الإعدادات', icon: Settings },
]

export function Navbar() {
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [isDark, setIsDark] = useState(true)
  const toggleTheme = () => setIsDark(current => { document.documentElement.classList.toggle('light-mode', current); return !current })
  return <>
    {open && <button className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} aria-label="إغلاق القائمة"/>}
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-green-100/10 bg-[#080e0b]/85 shadow-[0_12px_45px_rgba(0,0,0,.18)] backdrop-blur-2xl">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-green-300/20 bg-green-300/10 text-green-300"><Wallet className="h-5 w-5"/></span>
          <span><strong className="block text-lg font-black tracking-tight text-white">MoneyFlow<span className="text-green-300">.</span></strong><small className="block text-[9px] font-semibold tracking-[.23em] text-text-dim">FINANCIAL CONTROL</small></span>
        </Link>
        <div className="hidden items-center gap-1 rounded-2xl border border-white/[.06] bg-white/[.025] p-1 lg:flex">
          {NAV_ITEMS.map(item => { const Icon=item.icon; const active=location.pathname===item.path||(item.path!=='/'&&location.pathname.startsWith(item.path)); return <Link key={item.path} to={item.path} aria-current={active?'page':undefined} className={cn('flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all',active?'bg-green-300/10 text-green-200':'text-text-muted hover:bg-white/5 hover:text-white')}><Icon className="h-4 w-4"/>{item.label}</Link> })}
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-full border border-green-300/15 bg-green-300/[.06] px-3 py-2 text-xs font-semibold text-green-200 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-green-300"/> مساحة خاصة</div>
          <Button variant="ghost" size="sm" onClick={toggleTheme} className="p-2" aria-label="تغيير المظهر">{isDark?<Sun className="h-4 w-4"/>:<Moon className="h-4 w-4"/>}</Button>
          <Button variant="ghost" size="sm" onClick={() => setOpen(!open)} className="p-2 lg:hidden" aria-label="القائمة">{open?<X className="h-5 w-5"/>:<Menu className="h-5 w-5"/>}</Button>
        </div>
      </div>
      <div className={cn('overflow-hidden border-t border-white/[.06] bg-[#0b120e] transition-all duration-300 lg:hidden',open?'max-h-96 opacity-100':'max-h-0 opacity-0')}>
        <div className="space-y-1 px-4 py-3">{NAV_ITEMS.map(item=>{const Icon=item.icon;const active=location.pathname===item.path;return <Link key={item.path} to={item.path} onClick={()=>setOpen(false)} className={cn('flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold',active?'bg-green-300/10 text-green-200':'text-text-muted hover:bg-white/5')}><Icon className="h-5 w-5"/>{item.label}</Link>})}</div>
      </div>
    </nav>
  </>
}

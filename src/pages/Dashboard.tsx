import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'
import { BalanceCard } from '../components/Dashboard/BalanceCard'
import { ChartsSection } from '../components/Dashboard/Charts'
import { Navbar } from '../components/Layout/Navbar'
import { MoneyAnimation } from '../components/MoneyAnimation'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { formatCurrency, parseLocalDate } from '../lib/utils'
import { Plus, ArrowUpRight, ArrowDownLeft, ArrowUpLeft, Activity, Download, ShieldCheck, WalletCards } from 'lucide-react'
import { cn } from '../lib/utils'

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

export function Dashboard() {
  const { transactions, fetchTransactions, fetchGoals, showMoneyAnimation, lastMoneyEvent } = useStore()
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(() => (
    (window as Window & { __moneyFlowInstallPrompt?: InstallPromptEvent }).__moneyFlowInstallPrompt ?? null
  ))
  const [showInstallHelp, setShowInstallHelp] = useState(false)

  useEffect(() => {
    fetchTransactions()
    fetchGoals()
    const storedWindow = window as Window & { __moneyFlowInstallPrompt?: InstallPromptEvent }
    if (storedWindow.__moneyFlowInstallPrompt) setInstallPrompt(storedWindow.__moneyFlowInstallPrompt)

    const handler = (event: Event) => {
      event.preventDefault()
      const promptEvent = event as InstallPromptEvent
      storedWindow.__moneyFlowInstallPrompt = promptEvent
      setInstallPrompt(promptEvent)
      setShowInstallHelp(false)
    }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('moneyflow-install-available', () => {
      if (storedWindow.__moneyFlowInstallPrompt) setInstallPrompt(storedWindow.__moneyFlowInstallPrompt)
    })
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [fetchTransactions, fetchGoals])

  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const monthTransactions = transactions.filter(tx => {
    const date = parseLocalDate(tx.date)
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear
  })
  const monthIncome = monthTransactions.filter(tx => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0)
  const monthExpense = monthTransactions.filter(tx => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0)

  const installApp = async () => {
    if (!installPrompt) {
      setShowInstallHelp(true)
      return
    }

    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    if (choice.outcome === 'accepted') {
      ;(window as Window & { __moneyFlowInstallPrompt?: InstallPromptEvent }).__moneyFlowInstallPrompt = undefined
      setInstallPrompt(null)
    }
  }

  return (
    <div className="min-h-screen bg-bg">
      <div className="bg-glow" aria-hidden="true" />
      <div className="bg-grid fixed inset-0 pointer-events-none z-0" aria-hidden="true" />
      <Navbar />
      <main className="relative z-10 mx-auto max-w-[1440px] px-4 pb-28 pt-24 sm:px-6 lg:px-10">
        <section className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="card-entrance">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[.24em] text-green-400">
              <span className="h-2 w-2 rounded-full bg-green-400 shadow-[0_0_14px_#20d69a]" />
              PERSONAL FINANCE / OVERVIEW
            </div>
            <h1 className="text-3xl font-black tracking-tight text-text md:text-5xl">Take control of your money.</h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-text-muted md:text-base">Every income, every expense, and every financial decision in one place. Your money, made clear.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 card-entrance stagger-1">
            <Button onClick={installApp} className="gap-2"><Download className="h-4 w-4" /> Install App</Button>
            <Button variant="secondary" onClick={() => window.location.href = '/transactions?action=add'} className="gap-2"><Plus className="h-4 w-4" /> Add Transaction</Button>
          </div>
        </section>
        {showInstallHelp && (
          <div className="mb-6 rounded-xl border border-green-400/20 bg-green-400/5 px-4 py-3 text-sm text-text-muted" role="status">
            To install MoneyFlow, open your browser menu and choose <strong className="text-green-300">Install MoneyFlow</strong> or <strong className="text-green-300">Add to Home screen</strong>.
          </div>
        )}

        <section className="mb-7 grid gap-5 xl:grid-cols-[1.55fr_.85fr]">
          <BalanceCard />
          <Card className="relative min-h-[245px] overflow-hidden border-green-400/15 bg-[#0c1711]" padding="lg">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_45%,rgba(32,214,154,.13),transparent_58%)]" />
            <div className="coin-stage" aria-hidden="true">
              <div className="coin-shadow" />
              <div className="coin-orbit"><div className="coin-disc" /></div>
            </div>
            <div className="relative z-10 max-w-[55%]">
              <span className="text-[10px] font-bold tracking-[.25em] text-gold-400">YOUR MONEY. YOUR RULES.</span>
              <h2 className="mt-3 text-2xl font-extrabold leading-tight text-white">Make every pound<br/>count.</h2>
              <p className="mt-3 text-xs leading-6 text-text-muted">Record every move and see your balance update instantly.</p>
              <div className="mt-5 flex items-center gap-2 text-xs text-green-300"><ShieldCheck className="h-4 w-4"/> Your data is saved in your private workspace</div>
            </div>
          </Card>
        </section>

        <section className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Card className="glass-hover" padding="md">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-text-muted">Income This Month</p><p className="mt-2 text-2xl font-black tabular-nums text-green-400">{formatCurrency(monthIncome)}</p><p className="mt-1 text-xs text-text-dim">{monthTransactions.filter(t=>t.type==='income').length} income entries</p></div>
              <div className="rounded-2xl border border-green-400/15 bg-green-400/10 p-3 text-green-400"><ArrowDownLeft className="h-6 w-6"/></div>
            </div>
          </Card>
          <Card className="glass-hover" padding="md">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-text-muted">Expenses This Month</p><p className="mt-2 text-2xl font-black tabular-nums text-red-300">{formatCurrency(monthExpense)}</p><p className="mt-1 text-xs text-text-dim">{monthTransactions.filter(t=>t.type==='expense').length} expense entries</p></div>
              <div className="rounded-2xl border border-red-400/15 bg-red-400/10 p-3 text-red-300"><ArrowUpLeft className="h-6 w-6"/></div>
            </div>
          </Card>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button onClick={() => { window.location.href = '/transactions?action=add&type=income' }} className="group flex items-center justify-between rounded-2xl border border-green-400/25 bg-gradient-to-l from-green-400/10 to-transparent p-5 text-left transition hover:border-green-300/55 hover:bg-green-400/10">
            <div className="flex items-center gap-4"><span className="rounded-xl bg-green-400/15 p-3 text-green-300"><ArrowDownLeft className="h-6 w-6"/></span><span><strong className="block text-base text-text">Record Income</strong><small className="mt-1 block text-xs text-text-muted">Add money to your available balance</small></span></div><Plus className="h-5 w-5 text-green-300 transition group-hover:rotate-90"/>
          </button>
          <button onClick={() => { window.location.href = '/transactions?action=add&type=expense' }} className="group flex items-center justify-between rounded-2xl border border-red-300/20 bg-gradient-to-l from-red-400/10 to-transparent p-5 text-right transition hover:border-red-300/50 hover:bg-red-400/10">
            <div className="flex items-center gap-4"><span className="rounded-xl bg-red-400/10 p-3 text-red-300"><ArrowUpLeft className="h-6 w-6"/></span><span><strong className="block text-base text-text">Record Expense</strong><small className="mt-1 block text-xs text-text-muted">Deduct an amount from your available balance</small></span></div><Plus className="h-5 w-5 text-red-300 transition group-hover:rotate-90"/>
          </button>
        </section>

        <section className="mb-8"><div className="mb-4 flex items-center gap-2"><Activity className="h-5 w-5 text-green-400"/><h2 className="text-lg font-bold">Financial Overview</h2><span className="text-xs text-text-dim">/ ANALYTICS</span></div><ChartsSection /></section>

        <section className="card-entrance stagger-3">
          <div className="mb-4 flex items-center justify-between">
            <div><h2 className="text-xl font-bold">Recent Activity</h2><p className="mt-1 text-xs text-text-muted">Track your latest income and expenses</p></div>
            <a href="/transactions" className="flex items-center gap-1 text-sm font-semibold text-green-300 hover:text-green-200">All Transactions <ArrowUpRight className="h-4 w-4"/></a>
          </div>
          <Card padding="none">
            {transactions.length === 0 ? <div className="py-14 text-center"><WalletCards className="mx-auto mb-3 h-9 w-9 text-green-400/70"/><h3 className="font-bold">No activity yet</h3><p className="mt-2 text-sm text-text-muted">Add your first income or expense to start tracking your balance.</p></div> : <div className="divide-y divide-border/70">{transactions.slice(0,6).map((tx,index)=>{const incoming=tx.type==='income';return <div key={tx.id} className={cn("flex items-center justify-between gap-4 border-l-2 px-4 py-4 transition hover:bg-white/[.035] sm:px-5",incoming?"border-green-400/70":"border-red-400/70")} style={{animationDelay:`${index*.05}s`}}><div className="flex min-w-0 items-center gap-3"><span className={cn('rounded-xl p-2.5',incoming?'bg-green-400/10 text-green-300':'bg-red-400/10 text-red-300')}>{incoming?<ArrowDownLeft className="h-5 w-5"/>:<ArrowUpLeft className="h-5 w-5"/>}</span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="truncate text-sm font-bold">{tx.category_name}</p><span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",incoming?"border-green-300/25 bg-green-400/10 text-green-300":"border-red-300/25 bg-red-400/10 text-red-300")}>{incoming?"MONEY IN":"MONEY OUT"}</span></div><p className="mt-1 text-xs text-text-dim">{parseLocalDate(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p></div></div><span className={cn('shrink-0 text-sm font-extrabold tabular-nums',incoming?'text-green-300':'text-red-300')}>{incoming?'+':'−'}{formatCurrency(tx.amount)}</span></div>})}</div>}
          </Card>
        </section>
      </main>
      {showMoneyAnimation && lastMoneyEvent && <MoneyAnimation type={lastMoneyEvent.type} amount={lastMoneyEvent.amount}/>}
      <button onClick={() => window.location.href = '/transactions?action=add'} className="fab fixed bottom-5 left-5 z-40 grid place-items-center lg:hidden" aria-label="Add Transaction"><Plus className="h-7 w-7"/></button>
    </div>
  )
}

import { useStore } from '../../store/useStore'
import { formatCurrency } from '../../lib/utils'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { Card } from '../ui/Card'
import { cn } from '../../lib/utils'
import { MoneyRain } from '../MoneyAnimation'

export function BalanceCard() {
  const { getBalance, getTotalIncome, getTotalExpense, transactions } = useStore()
  const balance = getBalance()
  const income = getTotalIncome()
  const expense = getTotalExpense()
  const latestTransaction = transactions[0]

  const isPositive = balance >= 0
  const balanceColor = isPositive ? 'text-green-400' : 'text-red-400'
  const balanceGlow = isPositive ? 'drop-shadow-[0_0_30px_rgba(34,197,94,0.4)]' : 'drop-shadow-[0_0_30px_rgba(239,68,68,0.4)]'

  return (
    <>
      <MoneyRain trigger={!!latestTransaction && latestTransaction.type === 'income'} type="income" />
      <MoneyRain trigger={!!latestTransaction && latestTransaction.type === 'expense'} type="expense" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Main Balance Card */}
        <Card className="relative overflow-hidden glass-gold card-entrance" padding="lg">
          <div className="absolute inset-0 bg-gradient-to-br from-gold-500/5 via-transparent to-green-500/5" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-text-muted text-sm font-medium">الرصيد الكلي</span>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-500/20 to-green-500/20 flex items-center justify-center">
                <svg className="w-5 h-5 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="relative">
              <span className={cn('text-4xl md:text-5xl lg:text-6xl font-black tabular-nums', balanceColor, balanceGlow)}>
                {formatCurrency(Math.abs(balance))}
              </span>
              <span className={cn('absolute -top-2 right-0 text-xs font-bold px-2 py-0.5 rounded-full', isPositive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400')}>
                {isPositive ? 'فائض' : 'عجز'}
              </span>
            </div>
            <p className="mt-3 text-sm text-text-muted">
              {isPositive ? 'ممتاز! أنت توفر' : 'انتبه لمصروفاتك'}
            </p>
          </div>
        </Card>

        {/* Income Card */}
        <Card className="glass-green card-entrance stagger-1" padding="lg">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-text-muted text-sm font-medium">إجمالي الدخل</span>
              <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                <ArrowUpRight className="w-5 h-5 text-green-400" />
              </div>
            </div>
            <div className="text-3xl md:text-4xl font-black tabular-nums text-green-400 drop-shadow-[0_0_20px_rgba(34,197,94,0.3)]">
              {formatCurrency(income)}
            </div>
            <p className="mt-3 text-sm text-text-muted">
              {transactions.filter(t => t.type === 'income').length} عملية هذا الشهر
            </p>
          </div>
        </Card>

        {/* Expense Card */}
        <Card className="card-entrance stagger-2" padding="lg">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-text-muted text-sm font-medium">إجمالي المصروفات</span>
              <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                <ArrowDownRight className="w-5 h-5 text-red-400" />
              </div>
            </div>
            <div className="text-3xl md:text-4xl font-black tabular-nums text-red-400 drop-shadow-[0_0_20px_rgba(239,68,68,0.3)]">
              {formatCurrency(expense)}
            </div>
            <p className="mt-3 text-sm text-text-muted">
              {transactions.filter(t => t.type === 'expense').length} عملية هذا الشهر
            </p>
          </div>
        </Card>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <QuickStat
          label="متوسط يومي"
          value={formatCurrency(expense / 30)}
          icon="📊"
          trend={-5.2}
        />
        <QuickStat
          label="أعلى مصروف"
          value={formatCurrency(Math.max(...transactions.filter(t => t.type === 'expense').map(t => t.amount), 0))}
          icon="📈"
          trend={12.5}
        />
        <QuickStat
          label="أعلى دخل"
          value={formatCurrency(Math.max(...transactions.filter(t => t.type === 'income').map(t => t.amount), 0))}
          icon="💰"
          trend={8.3}
        />
        <QuickStat
          label="معدل الادخار"
          value={income > 0 ? `${((income - expense) / income * 100).toFixed(1)}%` : '0%'}
          icon="🎯"
          trend={income > expense ? 15.2 : -3.1}
        />
      </div>
    </>
  )
}

function QuickStat({ label, value, icon, trend }: { label: string; value: string; icon: string; trend: number }) {
  const isPositive = trend >= 0
  return (
    <Card className="card-entrance glass-hover" padding="md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-text-muted text-xs font-medium">{label}</p>
          <p className="text-xl font-black tabular-nums text-text mt-1">{value}</p>
        </div>
        <div className={cn('text-3xl', isPositive ? 'text-green-400' : 'text-red-400')}>{icon}</div>
      </div>
      <div className="mt-3 flex items-center gap-1">
        <span className={cn('text-xs font-bold', isPositive ? 'text-green-400' : 'text-red-400')}>
          {isPositive ? '▲' : '▼'} {Math.abs(trend)}%
        </span>
        <span className="text-xs text-text-dim">من الشهر الماضي</span>
      </div>
    </Card>
  )
}
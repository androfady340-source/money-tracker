import { useStore } from '../../store/useStore'
import { formatCurrency } from '../../lib/utils'
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react'
import { Card } from '../ui/Card'
import { cn } from '../../lib/utils'
import { MoneyRain } from '../MoneyAnimation'

export function BalanceCard() {
  const { getBalance, getTotalIncome, getTotalExpense, transactions, showMoneyAnimation, lastMoneyEvent } = useStore()
  const balance=getBalance(), income=getTotalIncome(), expense=getTotalExpense()
  const latest=transactions[0]
  const savingRate=income>0?Math.max(0,((income-expense)/income)*100):0
  return <>
    <MoneyRain trigger={showMoneyAnimation && lastMoneyEvent?.type === 'income'} type="income"/>
    <MoneyRain trigger={showMoneyAnimation && lastMoneyEvent?.type === 'expense'} type="expense"/>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <Card className="relative min-h-[220px] overflow-hidden border-green-300/20 bg-gradient-to-br from-[#14271d] via-[#0d1a13] to-[#0a110d] sm:col-span-2 xl:col-span-1" padding="lg">
        <div className="absolute -left-16 -top-20 h-64 w-64 rounded-full bg-green-300/[.09] blur-3xl"/>
        <div className="absolute bottom-0 right-0 h-36 w-36 rounded-full bg-gold-400/[.07] blur-3xl"/>
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between"><span className="text-sm font-semibold text-text-muted">Available Balance</span><span className="rounded-xl border border-green-300/15 bg-green-300/10 p-2.5 text-green-300"><Wallet className="h-5 w-5"/></span></div>
          <div className="my-5"><div className={cn('text-4xl font-black tracking-tight tabular-nums md:text-[2.7rem]',balance>=0?'text-white':'text-red-300')}>{formatCurrency(balance)}</div><div className="mt-3 flex items-center gap-2 text-xs text-green-200"><span className="h-1.5 w-1.5 rounded-full bg-green-300"/>{balance>=0?'Available to spend':'Your balance is below zero'}</div></div>
          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-text-dim"><span>Total income minus expenses</span><span className="font-semibold text-green-200">LIVE BALANCE</span></div>
        </div>
      </Card>
      <Card className="glass-hover min-h-[220px]" padding="lg">
        <div className="flex items-center justify-between"><span className="text-sm font-semibold text-text-muted">Total Income</span><span className="rounded-xl bg-green-300/10 p-2.5 text-green-300"><ArrowDownRight className="h-5 w-5"/></span></div>
        <div className="mt-7 text-3xl font-black tabular-nums text-green-300">{formatCurrency(income)}</div>
        <div className="mt-3 flex items-center gap-2 text-xs text-text-dim"><TrendingUp className="h-4 w-4 text-green-300"/>{transactions.filter(t=>t.type==='income').length} income entries recorded</div>
        <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/[.06]"><div className="h-full rounded-full bg-gradient-to-l from-green-200 to-green-600" style={{width:income+expense>0?String(income/(income+expense)*100)+'%':'0%'}}/></div>
      </Card>
      <Card className="glass-hover min-h-[220px]" padding="lg">
        <div className="flex items-center justify-between"><span className="text-sm font-semibold text-text-muted">Total Expenses</span><span className="rounded-xl bg-red-300/10 p-2.5 text-red-300"><ArrowUpRight className="h-5 w-5"/></span></div>
        <div className="mt-7 text-3xl font-black tabular-nums text-red-300">{formatCurrency(expense)}</div>
        <div className="mt-3 flex items-center gap-2 text-xs text-text-dim"><TrendingDown className="h-4 w-4 text-red-300"/>{transactions.filter(t=>t.type==='expense').length} expense entries recorded</div>
        <div className="mt-6 flex items-center justify-between text-xs text-text-dim"><span className="flex items-center gap-2"><PiggyBank className="h-4 w-4 text-gold-400"/> Savings Rate</span><strong className="text-gold-300">{savingRate.toFixed(1)}%</strong></div>
      </Card>
    </div>
  </>
}

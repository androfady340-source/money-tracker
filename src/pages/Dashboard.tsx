'use client'

import { useEffect } from 'react'
import { useStore } from '../store/useStore'
import { BalanceCard } from '../components/Dashboard/BalanceCard'
import { ChartsSection } from '../components/Dashboard/Charts'
import { Navbar } from '../components/Layout/Navbar'
import { MoneyAnimation } from '../components/MoneyAnimation'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { formatCurrency } from '../lib/utils'
import { Plus, ArrowUpRight } from 'lucide-react'
import { cn } from '../lib/utils'

export function Dashboard() {
  const {
    transactions,
    fetchTransactions,
    fetchGoals,
    showMoneyAnimation,
  } = useStore()

  useEffect(() => {
    fetchTransactions()
    fetchGoals()
  }, [fetchTransactions, fetchGoals])

  const latestTransaction = transactions[0]

  return (
    <div className="min-h-screen bg-bg">
      {/* Animated Background */}
      <div className="bg-glow" aria-hidden="true" />
      <div className="bg-grid fixed inset-0 pointer-events-none z-0" aria-hidden="true" />

      <Navbar />

      <main className="pt-20 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative z-10">
        {/* Welcome Header */}
        <div className="mb-8 card-entrance">
          <h1 className="text-3xl md:text-4xl font-black text-text mb-2">
            مرحباً بك في MoneyFlow 👋
          </h1>
          <p className="text-text-muted">
            تتبع مصاريفك، حقق أهدافك، وابنِ ثروتك بذكاء
          </p>
        </div>

        {/* Balance Cards */}
        <BalanceCard />

        {/* Quick Action - Add Transaction */}
        <div className="mb-8 card-entrance stagger-3">
          <Card className="glass-gold" padding="lg">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-500/20 to-green-500/20 flex items-center justify-center">
                  <Plus className="w-8 h-8 text-gold-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-text">إضافة معاملة سريعة</h3>
                  <p className="text-sm text-text-muted">سجل دخل أو مصروف في ثوانٍ</p>
                </div>
              </div>
              <Button onClick={() => window.dispatchEvent(new CustomEvent('open-add-transaction'))} className="gap-2">
                <Plus className="w-5 h-5" />
                معاملة جديدة
              </Button>
            </div>
          </Card>
        </div>

        {/* Charts Section */}
        <ChartsSection />

        {/* Recent Transactions Preview */}
        {transactions.length > 0 && (
          <div className="card-entrance stagger-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-text">أحدث المعاملات</h2>
              <a
                href="/transactions"
                onClick={(e) => {
                  e.preventDefault()
                  window.history.pushState(null, '', '/transactions')
                  window.dispatchEvent(new PopStateEvent('popstate'))
                }}
                className="text-sm text-gold-400 hover:text-gold-300 font-medium flex items-center gap-1"
              >
                عرض الكل
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
            <Card padding="none">
              <div className="divide-y divide-border">
                {transactions.slice(0, 5).map((tx, index) => {
                  const isIncome = tx.type === 'income'
                  return (
                    <div
                      key={tx.id}
                      className={cn(
                        'flex items-center justify-between p-4 hover:bg-surface-hover transition-colors',
                        'transaction-item'
                      )}
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={cn(
                            'w-10 h-10 rounded-xl flex items-center justify-center text-lg',
                            isIncome ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                          )}
                        >
                          {isIncome ? '+' : '−'}
                        </div>
                        <div>
                          <p className="font-medium text-text">{tx.category_name}</p>
                          <p className="text-xs text-text-muted">{new Date(tx.date).toLocaleDateString('ar-EG')}</p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          'font-black tabular-nums',
                          isIncome ? 'text-green-400' : 'text-red-400'
                        )}
                      >
                        {isIncome ? '+' : '−'}{formatCurrency(tx.amount)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </Card>
          </div>
        )}
      </main>

      {/* Global Money Animation */}
      {showMoneyAnimation && latestTransaction && (
        <MoneyAnimation
          type={latestTransaction.type}
          amount={latestTransaction.amount}
        />
      )}

      {/* Floating Action Button for Mobile */}
      <button
        onClick={() => window.dispatchEvent(new CustomEvent('open-add-transaction'))}
        className="fab fixed bottom-6 right-6 lg:hidden z-40"
        aria-label="إضافة معاملة جديدة"
      >
        <Plus className="w-7 h-7 text-bg mx-auto" />
      </button>
    </div>
  )
}
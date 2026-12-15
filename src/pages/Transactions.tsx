'use client'

import { useEffect, type ReactNode } from 'react'
import { useStore } from '../store/useStore'
import { Navbar } from '../components/Layout/Navbar'
import { TransactionList } from '../components/Transactions/TransactionList'
import { Card } from '../components/ui/Card'
import { ReceiptText, TrendingUp, TrendingDown, CalendarDays, Plus } from 'lucide-react'

export function TransactionsPage() {
  const { fetchTransactions, transactions } = useStore()

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  return (
    <div className="min-h-screen bg-bg">
      <div className="bg-glow" aria-hidden="true" />
      <div className="bg-grid fixed inset-0 pointer-events-none z-0" aria-hidden="true" />

      <Navbar />

      <main className="pt-20 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-8 card-entrance">
          <h1 className="text-3xl md:text-4xl font-black text-text mb-2">Transactions</h1>
          <p className="text-text-muted">Manage and track all your financial activity</p>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 card-entrance stagger-1">
          <StatCard
            label="إجمالي Transactions"
            value={transactions.length}
            icon={<ReceiptText className="h-5 w-5"/>}
            color="gold"
          />
          <StatCard
            label="Income"
            value={transactions.filter(t => t.type === 'income').length}
            icon={<TrendingUp className="h-5 w-5"/>}
            color="green"
          />
          <StatCard
            label="Expenses"
            value={transactions.filter(t => t.type === 'expense').length}
            icon={<TrendingDown className="h-5 w-5"/>}
            color="red"
          />
          <StatCard
            label="This Month"
            value={transactions.filter(t => {
              const txDate = new Date(`${t.date}T00:00:00`)
              const now = new Date()
              return txDate.getMonth() === now.getMonth() && txDate.getFullYear() === now.getFullYear()
            }).length}
            icon={<CalendarDays className="h-5 w-5"/>}
            color="blue"
          />
        </div>

        {/* Transaction List */}
        <Card padding="none" className="card-entrance stagger-2">
          <TransactionList />
        </Card>
      </main>

      {/* Floating Action Button */}
      <button
        onClick={() => window.location.href = '/transactions?action=add'}
        className="fab fixed bottom-6 right-6 lg:hidden z-40"
        aria-label="Add Funds معاملة جديدة"
      >
        <Plus className="h-6 w-6"/>
      </button>
    </div>
  )
}

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: ReactNode; color: string }) {
  const colors: Record<string, string> = {
    gold: 'text-gold-400 bg-gold-500/10 border-gold-500/20',
    green: 'text-green-400 bg-green-500/10 border-green-500/20',
    red: 'text-red-400 bg-red-500/10 border-red-500/20',
    blue: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  }

  return (
    <Card className={`glass-hover border ${colors[color]}`} padding="md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-text-muted font-medium">{label}</p>
          <p className="text-2xl font-black text-text mt-1">{value.toLocaleString('en-US')}</p>
        </div>
        <div className="rounded-xl bg-white/5 p-3 text-green-300">{icon}</div>
      </div>
    </Card>
  )
}
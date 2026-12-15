'use client'

import { useEffect, type ReactNode } from 'react'
import { useStore } from '../store/useStore'
import { Navbar } from '../components/Layout/Navbar'
import { GoalsSection } from '../components/Goals/GoalsSection'
import { Card } from '../components/ui/Card'
import { Target, CheckCircle2, ChartNoAxesCombined } from 'lucide-react'

export function GoalsPage() {
  const { fetchGoals, fetchTransactions, goals } = useStore()

  useEffect(() => {
    fetchGoals()
    fetchTransactions()
  }, [fetchGoals, fetchTransactions])

  const completedGoals = goals.filter(g => g.current_amount >= g.target_amount).length
  const totalProgress = goals.length > 0
    ? goals.reduce((sum, g) => sum + (g.target_amount > 0 ? g.current_amount / g.target_amount : 0), 0) / goals.length * 100
    : 0

  return (
    <div className="min-h-screen bg-bg">
      <div className="bg-glow" aria-hidden="true" />
      <div className="bg-grid fixed inset-0 pointer-events-none z-0" aria-hidden="true" />

      <Navbar />

      <main className="pt-20 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-8 card-entrance">
          <h1 className="text-3xl md:text-4xl font-black text-text mb-2">Savings Goals</h1>
          <p className="text-text-muted">Plan, save, and reach your financial goals</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 card-entrance stagger-1">
          <StatCard
            label="إجمالي الأهداف"
            value={goals.length}
            icon={<Target className="h-5 w-5"/>}
            color="gold"
          />
          <StatCard
            label="Completed"
            value={completedGoals}
            icon={<CheckCircle2 className="h-5 w-5"/>}
            color="green"
          />
          <StatCard
            label="Completion Rate"
            value={`${totalProgress.toFixed(0)}%`}
            icon={<ChartNoAxesCombined className="h-5 w-5"/>}
            color="blue"
          />
        </div>

        {/* Goals Section */}
        <Card padding="none" className="card-entrance stagger-2">
          <GoalsSection />
        </Card>
      </main>
    </div>
  )
}

function StatCard({ label, value, icon, color }: { label: string; value: string | number; icon: ReactNode; color: string }) {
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
          <p className="text-2xl font-black text-text mt-1">{value}</p>
        </div>
        <div className="rounded-xl bg-white/5 p-3 text-green-300">{icon}</div>
      </div>
    </Card>
  )
}
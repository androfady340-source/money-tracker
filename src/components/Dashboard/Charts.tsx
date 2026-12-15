'use client'

import { useStore } from '../../store/useStore'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { ChartNoAxesCombined } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { formatCurrency } from '../../lib/utils'

const COLORS = {
  income: '#35d6a0',
  expense: '#e87979',
  gold: '#c7a86a',
  green: '#35d6a0',
  red: '#e87979',
  blue: '#3b82f6',
  purple: '#8b5cf6',
  orange: '#f97316',
  pink: '#ec4899',
  border: '#20352b',
  textDim: '#61756a',
  textMuted: '#91a69a',
  surface: '#101916',
  text: '#edf5f0',
  bg: '#070b0a',
}

const CATEGORY_LABELS: Record<string, string> = { food: 'Food', transport: 'Transport', entertainment: 'Entertainment', shopping: 'Shopping', bills: 'Bills', health: 'Health', education: 'Education', 'other-expense': 'Other Expenses', salary: 'Salary', freelance: 'Freelance', investment: 'Investments', gift: 'Gift', 'other-income': 'Other Income' }

const CATEGORY_COLORS: Record<string, string> = {
  food: '#ef4444',
  transport: '#f97316',
  entertainment: '#eab308',
  shopping: '#ec4899',
  bills: '#6366f1',
  health: '#ef4444',
  education: '#3b82f6',
  'other-expense': '#64748b',
  salary: '#22c55e',
  freelance: '#3b82f6',
  investment: '#8b5cf6',
  gift: '#ec4899',
  'other-income': '#64748b',
}

const currencyFormatter = (value: any) => {
  if (typeof value === 'number') return [value ? formatCurrency(value) : '0', '']
  return ['0', '']
}

export function ChartsSection() {
  const { getMonthlyData, getExpensesByCategory, getIncomeByCategory, transactions, dateRange, setDateRange } = useStore()
  const monthlyData = getMonthlyData()
  const expensesByCat = getExpensesByCategory()
  const incomeByCat = getIncomeByCategory()

  if (transactions.length === 0) {
    return (
      <Card className="card-entrance" padding="lg">
        <div className="text-center py-12">
          <ChartNoAxesCombined className="mx-auto mb-4 h-10 w-10 text-green-300"/>
          <h3 className="text-xl font-semibold text-text mb-2">No data yet</h3>
          <p className="text-text-muted">Add your first transaction to see your analytics</p>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Monthly Trend */}
      <Card className="card-entrance" padding="lg">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Monthly Trend
            <DateRangeSelector value={dateRange} onChange={(value) => setDateRange(value as 'week' | 'month' | 'year' | 'all')} />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.income} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLORS.income} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.expense} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLORS.expense} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke={COLORS.textDim}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: COLORS.textMuted }}
                />
                <YAxis
                  stroke={COLORS.textDim}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: COLORS.textMuted }}
                  tickFormatter={(value) => formatCurrency(value).replace('EGP', '').trim()}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: COLORS.surface,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: '12px',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                  }}
                  labelStyle={{ color: COLORS.text, fontWeight: 600 }}
                  itemStyle={{ fontWeight: 500 }}
                  formatter={currencyFormatter}
                />
                <Legend
                  wrapperStyle={{ paddingTop: '20px' }}
                  formatter={(value) => value === 'income' ? 'Income' : 'Expenses'}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke={COLORS.income}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#incomeGradient)"
                  animationDuration={800}
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke={COLORS.expense}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#expenseGradient)"
                  animationDuration={800}
                  animationBegin={200}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Category Breakdown & Savings Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Categories Pie */}
        <Card className="card-entrance stagger-1" padding="lg">
          <CardHeader>
            <CardTitle>Expense Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              {Object.keys(expensesByCat).length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={Object.entries(expensesByCat).map(([category, value]) => ({
                        name: CATEGORY_LABELS[category] || category,
                        value,
                        color: CATEGORY_COLORS[category] || COLORS.gold,
                      }))}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${name} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                      labelLine={false}
                      stroke={COLORS.bg}
                      strokeWidth={3}
                    >
                      {Object.entries(expensesByCat).map(([category]) => (
                        <Cell key={category} fill={CATEGORY_COLORS[category] || COLORS.gold} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: COLORS.surface,
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: '12px',
                      }}
                      formatter={currencyFormatter}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-text-muted">No expenses yet</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Income Categories Pie */}
        <Card className="card-entrance stagger-2" padding="lg">
          <CardHeader>
            <CardTitle>Income Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              {Object.keys(incomeByCat).length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={Object.entries(incomeByCat).map(([category, value]) => ({
                        name: CATEGORY_LABELS[category] || category,
                        value,
                        color: CATEGORY_COLORS[category] || COLORS.green,
                      }))}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${name} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                      labelLine={false}
                      stroke={COLORS.bg}
                      strokeWidth={3}
                    >
                      {Object.entries(incomeByCat).map(([category]) => (
                        <Cell key={category} fill={CATEGORY_COLORS[category] || COLORS.green} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: COLORS.surface,
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: '12px',
                      }}
                      formatter={currencyFormatter}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-text-muted">No income yet</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Comparison Bar Chart */}
      <Card className="card-entrance stagger-3" padding="lg">
        <CardHeader>
          <CardTitle>Weekly Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={getWeeklyData(transactions)}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} vertical={false} />
                <XAxis
                  dataKey="week"
                  stroke={COLORS.textDim}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: COLORS.textMuted }}
                />
                <YAxis
                  stroke={COLORS.textDim}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: COLORS.textMuted }}
                  tickFormatter={(value) => formatCurrency(value).replace('EGP', '').trim()}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: COLORS.surface,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: '12px',
                  }}
                  formatter={currencyFormatter}
                />
                <Legend wrapperStyle={{ paddingTop: '10px' }} />
                <Bar
                  dataKey="income"
                  fill={COLORS.income}
                  radius={[8, 8, 0, 0]}
                  animationDuration={800}
                />
                <Bar
                  dataKey="expense"
                  fill={COLORS.expense}
                  radius={[8, 8, 0, 0]}
                  animationDuration={800}
                  animationBegin={200}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function DateRangeSelector({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="text-sm bg-surface border border-border rounded-lg px-3 py-1.5 text-text focus:outline-none focus:border-gold-500 cursor-pointer"
    >
      <option value="week">This Week</option>
      <option value="month">This Month</option>
      <option value="year">This Year</option>
      <option value="all">All Time</option>
    </select>
  )
}

function getWeeklyData(transactions: any[]) {
  const weeks: Record<string, { income: number; expense: number; week: string }> = {}
  const now = new Date()

  for (let i = 3; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i * 7)
    const weekStart = new Date(date)
    weekStart.setDate(date.getDate() - date.getDay())
    const key = weekStart.toISOString().split('T')[0]
    weeks[key] = { income: 0, expense: 0, week: `Week ${4 - i}` }
  }

  transactions.forEach((tx) => {
    const date = new Date(`${tx.date}T00:00:00`)
    const weekStart = new Date(date)
    weekStart.setDate(date.getDate() - date.getDay())
    const key = weekStart.toISOString().split('T')[0]
    if (weeks[key]) {
      if (tx.type === 'income') weeks[key].income += tx.amount
      else weeks[key].expense += tx.amount
    }
  })

  return Object.values(weeks)
}
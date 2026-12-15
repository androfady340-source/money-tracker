'use client'

import { useStore } from '../../store/useStore'
import { formatCurrency, getCategoryById, CATEGORIES, parseLocalDate } from '../../lib/utils'
import { Trash2, Edit2, Tag, Plus, ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Modal, ConfirmDialog } from '../ui/Modal'
import { TransactionForm } from './TransactionForm'
import { cn } from '../../lib/utils'
import { useState, useEffect } from 'react'

export function TransactionList() {
  const {
    transactions,
    deleteTransaction,
    updateTransaction,
    addTransaction,
    selectedCategory,
    setSelectedCategory,
    dateRange,
    setDateRange,
    isLoadingTransactions,
  } = useStore()

  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [newType, setNewType] = useState<'income' | 'expense'>('expense')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('action') === 'add') {
      setNewType(params.get('type') === 'income' ? 'income' : 'expense')
      setShowForm(true)
      window.history.replaceState({}, '', window.location.pathname)
    }
    const openForm = (event: Event) => {
      const detail = (event as CustomEvent<{ type?: 'income' | 'expense' }>).detail
      setNewType(detail?.type || 'expense')
      setShowForm(true)
    }
    window.addEventListener('open-add-transaction', openForm)
    return () => window.removeEventListener('open-add-transaction', openForm)
  }, [])
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

  // Filter transactions
  const filteredTransactions = transactions.filter((tx) => {
    if (selectedCategory && tx.category_id !== selectedCategory) return false

    if (dateRange !== 'all') {
      const txDate = parseLocalDate(tx.date)
      const now = new Date()
      if (dateRange === 'week') {
        const weekAgo = new Date(now)
        weekAgo.setDate(now.getDate() - 7)
        if (txDate < weekAgo) return false
      } else if (dateRange === 'month') {
        const monthAgo = new Date(now)
        monthAgo.setMonth(now.getMonth() - 1)
        if (txDate < monthAgo) return false
      } else if (dateRange === 'year') {
        const yearAgo = new Date(now)
        yearAgo.setFullYear(now.getFullYear() - 1)
        if (txDate < yearAgo) return false
      }
    }
    return true
  })

  // Group by date
  const groupedTransactions = filteredTransactions.reduce((acc, tx) => {
    const dateKey = parseLocalDate(tx.date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
    if (!acc[dateKey]) acc[dateKey] = []
    acc[dateKey].push(tx)
    return acc
  }, {} as Record<string, typeof filteredTransactions>)

  const allCategories = [...CATEGORIES.income, ...CATEGORIES.expense]

  return (
    <div className="space-y-6">
      {/* Header with filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4"/> New transaction
          </Button>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as any)}
            className="bg-surface border border-border rounded-xl px-4 py-2 text-text text-sm focus:outline-none focus:border-gold-500 cursor-pointer"
          >
            <option value="week">This week</option>
            <option value="month">This month</option>
            <option value="year">This year</option>
            <option value="all">All time</option>
          </select>
          <select
            value={selectedCategory || ''}
            onChange={(e) => setSelectedCategory(e.target.value || null)}
            className="bg-surface border border-border rounded-xl px-4 py-2 text-text text-sm focus:outline-none focus:border-gold-500 cursor-pointer"
          >
            <option value="">All categories</option>
            {allCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Transactions */}
      {isLoadingTransactions ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <TransactionSkeleton key={i} />
          ))}
        </div>
      ) : filteredTransactions.length === 0 ? (
        <Card className="text-center py-12">
          <Tag className="mx-auto mb-4 h-10 w-10 text-green-300"/>
          <h3 className="text-xl font-semibold text-text mb-2">No transactions yet</h3>
          <p className="text-text-muted mb-6">Add your first transaction to get started.</p>
          <Button onClick={() => setShowForm(true)}>Add transaction</Button>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedTransactions).map(([date, txs], dateIndex) => (
            <div key={date} className="card-entrance" style={{ animationDelay: `${dateIndex * 0.1}s` }}>
              <h4 className="text-sm font-semibold text-text-muted mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-gold-500" />
                {date}
                <span className="ml-2 px-2 py-0.5 text-xs bg-surface rounded-full text-text-dim">
                  {txs.length} transactions
                </span>
              </h4>
              <div className="space-y-2">
                {txs.map((tx, index) => (
                  <TransactionItem
                    key={tx.id}
                    transaction={tx}
                    index={index}
                    onEdit={() => setEditingId(tx.id)}
                    onDelete={() => setDeleteConfirmId(tx.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingId && (
        <Modal
          isOpen={true}
          onClose={() => setEditingId(null)}
          title="Edit transaction"
          size="md"
        >
          <TransactionForm
            initialData={transactions.find(t => t.id === editingId)!}
            onSubmit={async (data) => {
              await updateTransaction(editingId!, data)
              setEditingId(null)
            }}
            onCancel={() => setEditingId(null)}
          />
        </Modal>
      )}

      {/* Add Transaction Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="New Transaction"
        size="md"
      >
        <TransactionForm
          initialType={newType}
          onSubmit={async (data) => {
            await addTransaction(data)
            setShowForm(false)
          }}
          onCancel={() => setShowForm(false)}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        onConfirm={async () => {
          try {
            await deleteTransaction(deleteConfirmId!)
            setDeleteConfirmId(null)
          } catch (error) {
            window.alert(error instanceof Error ? error.message : 'Unable to delete this transaction.')
          }
        }}
        title="Delete transaction"
        message="Are you sure you want to delete this transaction? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  )
}

function TransactionItem({ transaction, index, onEdit, onDelete }: { transaction: any; index: number; onEdit: () => void; onDelete: () => void }) {
  const category = getCategoryById(transaction.category_id, transaction.type)
  const isIncome = transaction.type === 'income'
  return (
    <div className={cn('transaction-item group flex items-center gap-3 sm:gap-4', isIncome ? 'income' : 'expense')} style={{ animationDelay: `${index * 0.05}s` }}>
      <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border', isIncome ? 'border-green-300/25 bg-green-400/15 text-green-300' : 'border-red-300/25 bg-red-400/15 text-red-300')}>
        {isIncome ? <ArrowDownLeft className="h-6 w-6" /> : <ArrowUpRight className="h-6 w-6" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-bold text-text sm:text-base">{category?.name || transaction.category_name || transaction.category_id}</p>
          <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider', isIncome ? 'border-green-300/25 bg-green-400/10 text-green-300' : 'border-red-300/25 bg-red-400/10 text-red-300')}>{isIncome ? 'MONEY IN' : 'MONEY OUT'}</span>
        </div>
        <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-muted">
          <span>{parseLocalDate(transaction.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          {transaction.note && <span className="max-w-[220px] truncate rounded-md bg-white/[.045] px-2 py-0.5 text-text-muted">{transaction.note}</span>}
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className={cn('text-base font-black tabular-nums sm:text-lg', isIncome ? 'text-green-300' : 'text-red-300')}>{isIncome ? '+' : '−'}{formatCurrency(transaction.amount)}</span>
        <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
          <Button variant="ghost" size="sm" onClick={onEdit} className="h-8 w-8 p-1.5" aria-label="Edit transaction"><Edit2 className="h-4 w-4" /></Button>
          <Button variant="ghost" size="sm" onClick={onDelete} className="h-8 w-8 p-1.5 text-red-400 hover:bg-red-500/10" aria-label="Delete transaction"><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>
    </div>
  )
}

function TransactionSkeleton() {
  return (
    <div className="transaction-item flex items-center gap-4 animate-pulse">
      <div className="w-12 h-12 rounded-xl bg-surface" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-surface rounded w-3/4" />
        <div className="h-3 bg-surface rounded w-1/2" />
      </div>
      <div className="w-20 h-6 bg-surface rounded" />
    </div>
  )
}


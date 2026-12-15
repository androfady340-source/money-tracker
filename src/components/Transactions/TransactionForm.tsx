'use client'

import { useState, useEffect } from 'react'
import { CATEGORIES, getCategoryById, getErrorMessage } from '../../lib/utils'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { cn } from '../../lib/utils'
import { ArrowDownLeft, ArrowUpLeft, Tag } from 'lucide-react'

interface TransactionFormProps {
  initialType?: 'income' | 'expense'
  initialData?: {
    type: 'income' | 'expense'
    amount: number
    category_id: string
    category_name?: string
    category_icon?: string
    category_color?: string
    note?: string
    date: string
  }
  onSubmit: (data: {
    type: 'income' | 'expense'
    amount: number
    category_id: string
    category_name: string
    category_icon: string
    category_color: string
    note?: string
    date: string
  }) => Promise<void> | void
  onCancel: () => void
}

export function TransactionForm({ initialData, initialType, onSubmit, onCancel }: TransactionFormProps) {
  const [type, setType] = useState<'income' | 'expense'>(initialData?.type || initialType || 'expense')
  const [amount, setAmount] = useState(initialData?.amount?.toString() || '')
  const [categoryId, setCategoryId] = useState(initialData?.category_id || '')
  const [note, setNote] = useState(initialData?.note || '')
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Reset category when type changes
  useEffect(() => {
    const categories = CATEGORIES[type]
    if (categories.length > 0 && !categories.find(c => c.id === categoryId)) {
      setCategoryId(categories[0].id)
    }
  }, [type, categoryId])

  const categories = CATEGORIES[type]

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      newErrors.amount = 'Enter a valid amount greater than zero.'
    }
    if (!categoryId) {
      newErrors.category = 'Choose a category.'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate() || isSubmitting) return
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const category = getCategoryById(categoryId, type)
      await onSubmit({
        type,
        amount: parseFloat(amount),
        category_id: categoryId,
        category_name: category?.name || categoryId,
        category_icon: category?.icon || 'more-horizontal',
        category_color: category?.color || '#64748b',
        note: note.trim() || undefined,
        date,
      })
    } catch (error) {
      console.error('[MoneyFlow] Transaction save failed:', error)
      setSubmitError(getErrorMessage(error, 'Unable to save this transaction. Check the browser console for the underlying Supabase error.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Transaction type */}
      <div>
        <label className="block text-sm font-medium text-text-muted mb-3">Transaction type</label>
        <div className="flex gap-3">
          {(['income', 'expense'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                'flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200',
                type === t
                  ? (t === 'income' ? 'border-green-400 bg-green-400/10 shadow-[0_0_24px_rgba(52,211,153,.12)]' : 'border-red-400 bg-red-400/10 shadow-[0_0_24px_rgba(248,113,113,.12)]')
                  : 'border-border hover:border-border-light bg-surface'
              )}
            >
              <span className={cn('text-3xl', t === 'income' ? 'text-green-400' : 'text-red-400')}>
                {t === 'income' ? <ArrowDownLeft className="h-7 w-7" /> : <ArrowUpLeft className="h-7 w-7" />}
              </span>
              <span className={cn('font-semibold', type === t ? (t === 'income' ? 'text-green-300' : 'text-red-300') : 'text-text')}>
                {t === 'income' ? 'Income' : 'Expense'}
              </span>
              <span className={cn('text-xs', type === t ? (t === 'income' ? 'text-green-300' : 'text-red-300') : 'text-text-dim')}>
                {t === 'income' ? '+' : '−'} amount
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Amount */}
      <Input
        label={type === 'income' ? 'Income Amount' : 'Expense Amount'}
        type="number"
        step="0.01"
        min="0.01"
        placeholder="0.00"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        error={errors.amount}
        className="text-2xl font-bold text-center"
        inputMode="decimal"
      />

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-text-muted mb-3">Category</label>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryId(cat.id)}
              className={cn(
                'category-chip',
                categoryId === cat.id && 'active'
              )}
              style={{
                borderColor: categoryId === cat.id ? 'transparent' : cat.color,
                background: categoryId === cat.id
                  ? `linear-gradient(135deg, ${cat.color} 0%, ${cat.color}CC 100%)`
                  : 'var(--color-surface)',
                color: categoryId === cat.id ? '#0a0a0f' : cat.color,
              }}
            >
              <span className="text-lg"><Tag className="h-4 w-4" /></span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
        {errors.category && <p className="mt-1.5 text-sm text-red-400">{errors.category}</p>}
      </div>

      {/* Note */}
      <Input
        label="Note (optional)"
        placeholder="e.g. Monthly salary, groceries, rent..."
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={200}
      />

      {/* Date */}
      <Input
        label="Date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        max={new Date().toISOString().split('T')[0]}
      />

      {/* Actions */}
      {submitError && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">{submitError}</p>}
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1" disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" variant={type === 'income' ? 'primary' : 'danger'} className="flex-1" loading={isSubmitting} disabled={isSubmitting}>
          {initialData ? 'Save Changes' : type === 'income' ? 'Add Income' : 'Add Expense'}
        </Button>
      </div>
    </form>
  )
}


'use client'

import { useState, useEffect } from 'react'
import { CATEGORIES, getCategoryById } from '../../lib/utils'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { cn } from '../../lib/utils'

interface TransactionFormProps {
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
  }) => void
  onCancel: () => void
}

export function TransactionForm({ initialData, onSubmit, onCancel }: TransactionFormProps) {
  const [type, setType] = useState<'income' | 'expense'>(initialData?.type || 'expense')
  const [amount, setAmount] = useState(initialData?.amount?.toString() || '')
  const [categoryId, setCategoryId] = useState(initialData?.category_id || '')
  const [note, setNote] = useState(initialData?.note || '')
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0])
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Reset category when type changes
  useEffect(() => {
    const categories = CATEGORIES[type]
    if (categories.length > 0 && !categories.find(c => c.id === categoryId)) {
      setCategoryId(categories[0].id)
    }
  }, [type])

  const categories = CATEGORIES[type]

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = 'أدخل مبلغ صحيح'
    }
    if (!categoryId) {
      newErrors.category = 'اختر فئة'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validate()) {
      const category = getCategoryById(categoryId, type)
      onSubmit({
        type,
        amount: parseFloat(amount),
        category_id: categoryId,
        category_name: category?.name || categoryId,
        category_icon: category?.icon || 'more-horizontal',
        category_color: category?.color || '#64748b',
        note: note.trim() || undefined,
        date,
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Type Selector */}
      <div>
        <label className="block text-sm font-medium text-text-muted mb-3">نوع المعاملة</label>
        <div className="flex gap-3">
          {(['income', 'expense'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                'flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200',
                type === t
                  ? 'border-gold-500 bg-gold-500/10'
                  : 'border-border hover:border-border-light bg-surface'
              )}
            >
              <span className={cn('text-3xl', t === 'income' ? 'text-green-400' : 'text-red-400')}>
                {t === 'income' ? '💰' : '💸'}
              </span>
              <span className={cn('font-semibold', type === t ? 'text-gold-400' : 'text-text')}>
                {t === 'income' ? 'دخل' : 'مصروف'}
              </span>
              <span className={cn('text-xs', type === t ? 'text-gold-400' : 'text-text-dim')}>
                {t === 'income' ? '+' : '−'} مبلغ
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Amount Input */}
      <Input
        label="المبلغ"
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

      {/* Category Selector */}
      <div>
        <label className="block text-sm font-medium text-text-muted mb-3">الفئة</label>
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
              <span className="text-lg">{getCategoryEmoji(cat.icon)}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
        {errors.category && <p className="mt-1.5 text-sm text-red-400">{errors.category}</p>}
      </div>

      {/* Note Input */}
      <Input
        label="ملاحظة (اختياري)"
        placeholder="مثال: غداء مع الأصدقاء، فاتورة كهرباء..."
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={200}
      />

      {/* Date Input */}
      <Input
        label="التاريخ"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        max={new Date().toISOString().split('T')[0]}
      />

      {/* Submit Buttons */}
      <div className="flex gap-3 pt-4 border-t border-border">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          إلغاء
        </Button>
        <Button type="submit" variant={type === 'income' ? 'primary' : 'danger'} className="flex-1">
          {initialData ? 'حفظ التغييرات' : type === 'income' ? 'إضافة دخل' : 'إضافة مصروف'}
        </Button>
      </div>
    </form>
  )
}

function getCategoryEmoji(icon: string): string {
  const emojiMap: Record<string, string> = {
    'utensils': '🍔',
    'bus': '🚌',
    'gamepad-2': '🎮',
    'shopping-bag': '🛍️',
    'file-text': '📄',
    'heart-pulse': '🏥',
    'graduation-cap': '📚',
    'more-horizontal': '📦',
    'briefcase': '💼',
    'laptop': '💻',
    'trending-up': '📈',
    'gift': '🎁',
    'plus-circle': '➕',
  }
  return emojiMap[icon] || '📌'
}
'use client'

import { useState } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { cn } from '../../lib/utils'
import { Target, House, CarFront, Plane, Laptop, Smartphone, GraduationCap, Gem, Umbrella, Gamepad2, Camera, Watch } from 'lucide-react'

const GOAL_ICONS = ['target', 'house', 'car', 'plane', 'laptop', 'smartphone', 'graduation', 'gem', 'umbrella', 'gamepad', 'camera', 'watch']
const GOAL_ICON_COMPONENTS = [Target, House, CarFront, Plane, Laptop, Smartphone, GraduationCap, Gem, Umbrella, Gamepad2, Camera, Watch]
const GOAL_COLORS = [
  '#f5c542', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316',
  '#06b6d4', '#84cc16', '#f43f5e', '#6366f1', '#14b8a6', '#a855f7',
]

interface GoalFormProps {
  initialData?: {
    name: string
    target_amount: number
    current_amount: number
    icon: string
    color: string
    target_date?: string
  }
  onSubmit: (data: {
    name: string
    target_amount: number
    current_amount: number
    icon: string
    color: string
    target_date?: string
  }) => void
  onCancel: () => void
}

export function GoalForm({ initialData, onSubmit, onCancel }: GoalFormProps) {
  const [name, setName] = useState(initialData?.name || '')
  const [targetAmount, setTargetAmount] = useState(initialData?.target_amount?.toString() || '')
  const [currentAmount, setCurrentAmount] = useState(initialData?.current_amount?.toString() || '0')
  const [icon, setIcon] = useState(GOAL_ICONS.includes(initialData?.icon || '') ? initialData!.icon : GOAL_ICONS[0])
  const [color, setColor] = useState(initialData?.color || GOAL_COLORS[0])
  const [targetDate, setTargetDate] = useState(initialData?.target_date || '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!name.trim()) {
      newErrors.name = 'أدخل اسم الهدف'
    }
    if (!targetAmount || parseFloat(targetAmount) <= 0) {
      newErrors.targetAmount = 'أدخل مبلغ هدف صحيح'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validate()) {
      onSubmit({
        name: name.trim(),
        target_amount: parseFloat(targetAmount),
        current_amount: parseFloat(currentAmount) || 0,
        icon,
        color,
        target_date: targetDate || undefined,
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Name Input */}
      <Input
        label="اسم الهدف"
        placeholder="مثال: رحلة إلى باريس، سيارة جديدة، طوارئ..."
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        maxLength={50}
        autoFocus
      />

      {/* Icon Selector */}
      <div>
        <label className="block text-sm font-medium text-text-muted mb-3">أيقونة الهدف</label>
        <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-label="اختر أيقونة">
          {GOAL_ICONS.map((ic, index) => (
            <button
              key={ic}
              type="button"
              onClick={() => setIcon(ic)}
              role="radio"
              aria-checked={icon === ic}
              className={cn(
                'w-12 h-12 rounded-xl text-2xl transition-all duration-200 border-2 flex items-center justify-center',
                icon === ic
                  ? 'border-gold-500 bg-gold-500/10 scale-110 shadow-[0_0_20px_rgba(245,197,66,0.3)]'
                  : 'border-border hover:border-border-light bg-surface'
              )}
            >
              {(() => { const Icon = GOAL_ICON_COMPONENTS[index]; return <Icon className="h-5 w-5"/> })()}
            </button>
          ))}
        </div>
      </div>

      {/* Color Selector */}
      <div>
        <label className="block text-sm font-medium text-text-muted mb-3">لون الهدف</label>
        <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-label="اختر لون">
          {GOAL_COLORS.map((clr) => (
            <button
              key={clr}
              type="button"
              onClick={() => setColor(clr)}
              role="radio"
              aria-checked={color === clr}
              className={cn(
                'w-12 h-12 rounded-xl transition-all duration-200 border-3 relative',
                color === clr
                  ? 'border-gold-500 scale-110 shadow-[0_0_20px_rgba(245,197,66,0.3)]'
                  : 'border-transparent hover:border-border-light'
              )}
              style={{ background: clr }}
              aria-label={`لون ${clr}`}
            >
              {color === clr && (
                <svg className="absolute inset-0 w-full h-full text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Target Amount */}
      <Input
        label="المبلغ المستهدف"
        type="number"
        step="0.01"
        min="1"
        placeholder="0.00"
        value={targetAmount}
        onChange={(e) => setTargetAmount(e.target.value)}
        error={errors.targetAmount}
        className="text-2xl font-bold text-center"
        inputMode="decimal"
      />

      {/* Current Amount (optional) */}
      <Input
        label="المبلغ الحالي (اختياري)"
        type="number"
        step="0.01"
        min="0"
        placeholder="0.00"
        value={currentAmount}
        onChange={(e) => setCurrentAmount(e.target.value)}
        className="text-xl font-bold text-center"
        inputMode="decimal"
      />

      {/* Target Date */}
      <Input
        label="تاريخ الهدف (اختياري)"
        type="date"
        value={targetDate}
        onChange={(e) => setTargetDate(e.target.value)}
        min={new Date().toISOString().split('T')[0]}
      />

      {/* Submit Buttons */}
      <div className="flex gap-3 pt-4 border-t border-border">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          إلغاء
        </Button>
        <Button type="submit" variant="primary" className="flex-1">
          {initialData ? 'حفظ التغييرات' : 'إنشاء الهدف'}
        </Button>
      </div>
    </form>
  )
}
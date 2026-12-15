import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = 'EGP'): string {
  const preferredCurrency = typeof window !== 'undefined' ? localStorage.getItem('moneyflow-currency') || currency : currency
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: preferredCurrency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num)
}

export function parseLocalDate(date: string | Date): Date {
  if (date instanceof Date) return date
  return date.length === 10 && date[4] === '-' && date[7] === '-' ? new Date(`${date}T00:00:00`) : new Date(date)
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(parseLocalDate(date))
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date()
  const then = parseLocalDate(date)
  const diffMs = now.getTime() - then.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} min ago`
  if (diffHours < 24) return `${diffHours} hr ago`
  if (diffDays < 7) return `${diffDays} days ago`
  return formatDate(date)
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export const CATEGORIES = {
  income: [
    { id: 'salary', name: 'Salary', icon: 'briefcase', color: '#22c55e' },
    { id: 'freelance', name: 'Freelance', icon: 'laptop', color: '#3b82f6' },
    { id: 'investment', name: 'Investments', icon: 'trending-up', color: '#8b5cf6' },
    { id: 'gift', name: 'Gift', icon: 'gift', color: '#ec4899' },
    { id: 'other-income', name: 'Other income', icon: 'plus-circle', color: '#64748b' },
  ],
  expense: [
    { id: 'food', name: 'Food', icon: 'utensils', color: '#ef4444' },
    { id: 'transport', name: 'Transport', icon: 'bus', color: '#f97316' },
    { id: 'entertainment', name: 'Entertainment', icon: 'gamepad-2', color: '#eab308' },
    { id: 'shopping', name: 'Shopping', icon: 'shopping-bag', color: '#ec4899' },
    { id: 'bills', name: 'Bills', icon: 'file-text', color: '#6366f1' },
    { id: 'health', name: 'Health', icon: 'heart-pulse', color: '#ef4444' },
    { id: 'education', name: 'Education', icon: 'graduation-cap', color: '#3b82f6' },
    { id: 'other-expense', name: 'Other expense', icon: 'more-horizontal', color: '#64748b' },
  ],
} as const

export type Category = typeof CATEGORIES.income[number] | typeof CATEGORIES.expense[number]

export function getCategoryById(id: string, type: 'income' | 'expense'): Category | undefined {
  return CATEGORIES[type].find(c => c.id === id)
}

export function getAllCategories(type: 'income' | 'expense'): readonly Category[] {
  return CATEGORIES[type]
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (typeof error === 'string' && error.trim()) return error
  if (error instanceof Error && error.message) return error.message

  if (error && typeof error === 'object') {
    const value = error as Record<string, unknown>
    const fields = ['message', 'details', 'hint', 'code', 'status', 'statusCode']
    const parts = fields
      .map((field) => value[field])
      .filter((part): part is string | number => (typeof part === 'string' && part.trim().length > 0) || typeof part === 'number')
      .map(String)
    if (parts.length) return [...new Set(parts)].join(' — ')

    try {
      const serialized = JSON.stringify(error)
      if (serialized && serialized !== '{}') return serialized
    } catch {
      // Fall through to the safe fallback for non-serializable errors.
    }
  }

  return fallback
}

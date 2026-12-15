import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = 'EGP'): string {
  return new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('ar-EG').format(num)
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date()
  const then = new Date(date)
  const diffMs = now.getTime() - then.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'الآن'
  if (diffMins < 60) return `منذ ${diffMins} دقيقة`
  if (diffHours < 24) return `منذ ${diffHours} ساعة`
  if (diffDays < 7) return `منذ ${diffDays} يوم`
  return formatDate(date)
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export const CATEGORIES = {
  income: [
    { id: 'salary', name: 'راتب', icon: 'briefcase', color: '#22c55e' },
    { id: 'freelance', name: 'فري لانسر', icon: 'laptop', color: '#3b82f6' },
    { id: 'investment', name: 'استثمارات', icon: 'trending-up', color: '#8b5cf6' },
    { id: 'gift', name: 'هدية', icon: 'gift', color: '#ec4899' },
    { id: 'other-income', name: 'أخرى', icon: 'plus-circle', color: '#64748b' },
  ],
  expense: [
    { id: 'food', name: 'أكل', icon: 'utensils', color: '#ef4444' },
    { id: 'transport', name: 'مواصلات', icon: 'bus', color: '#f97316' },
    { id: 'entertainment', name: 'ترفيه', icon: 'gamepad-2', color: '#eab308' },
    { id: 'shopping', name: 'تسوق', icon: 'shopping-bag', color: '#ec4899' },
    { id: 'bills', name: 'فواتير', icon: 'file-text', color: '#6366f1' },
    { id: 'health', name: 'صحة', icon: 'heart-pulse', color: '#ef4444' },
    { id: 'education', name: 'تعليم', icon: 'graduation-cap', color: '#3b82f6' },
    { id: 'other-expense', name: 'أخرى', icon: 'more-horizontal', color: '#64748b' },
  ],
} as const

export type Category = typeof CATEGORIES.income[number] | typeof CATEGORIES.expense[number]

export function getCategoryById(id: string, type: 'income' | 'expense'): Category | undefined {
  return CATEGORIES[type].find(c => c.id === id)
}

export function getAllCategories(type: 'income' | 'expense'): readonly Category[] {
  return CATEGORIES[type]
}
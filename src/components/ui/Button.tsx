import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'fab'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, disabled, children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-50 disabled:cursor-not-allowed'

    const variants = {
      primary: 'bg-gradient-to-r from-gold-500 to-gold-600 text-bg font-semibold shadow-[0_4px_16px_rgba(245,197,66,0.4)] hover:shadow-[0_8px_24px_rgba(245,197,66,0.5),0_0_30px_rgba(245,197,66,0.4)] hover:-translate-y-0.5 active:translate-y-0',
      secondary: 'bg-surface text-text border border-border hover:border-border-light hover:bg-surface-hover',
      danger: 'bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold shadow-[0_4px_16px_rgba(239,68,68,0.4)] hover:shadow-[0_8px_24px_rgba(239,68,68,0.5)] hover:-translate-y-0.5 active:translate-y-0',
      ghost: 'text-text-muted hover:text-text hover:bg-surface-hover',
      fab: 'w-16 h-16 rounded-full bg-gradient-to-br from-gold-500 to-gold-600 text-bg font-bold shadow-[0_0_30px_rgba(245,197,66,0.4),0_20px_40px_-12px_rgba(0,0,0,0.5)] hover:scale-110 hover:rotate-90 hover:shadow-[0_0_40px_rgba(245,197,66,0.6),0_0_80px_rgba(245,197,66,0.4),0_20px_40px_-12px_rgba(0,0,0,0.5)] active:scale-95 active:rotate-90',
    }

    const sizes = {
      sm: 'px-3 py-1.5 text-sm gap-1.5',
      md: 'px-5 py-2.5 text-base gap-2',
      lg: 'px-7 py-3.5 text-lg gap-2.5',
    }

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
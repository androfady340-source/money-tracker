import { type ReactNode, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Button } from './Button'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  description?: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  showCloseButton?: boolean
}

export function Modal({ isOpen, onClose, title, description, children, size = 'md', showCloseButton = true }: ModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen || typeof document === 'undefined') return null

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-[min(90vw,1440px)]',
  }

  return createPortal(
    <>
      <button type="button" aria-label="Close dialog" tabIndex={-1} className="fixed inset-0 z-[9998] cursor-default bg-black/80 backdrop-blur-md" onClick={onClose} />
      <div className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto overscroll-contain p-3 sm:p-6">
        <section
          className={cn(
            'relative my-0 w-full max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] shrink-0 overflow-x-hidden overflow-y-auto overscroll-y-contain rounded-2xl border border-border bg-surface shadow-[0_30px_100px_rgba(0,0,0,.75)]',
            sizes[size]
          )}
          onClick={(event) => event.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? 'modal-title' : undefined}
          aria-describedby={description ? 'modal-description' : undefined}
        >
          {(title || showCloseButton) && (
            <header className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-border bg-surface px-4 py-4 sm:px-6">
              <div className="min-w-0">
                {title && <h2 id="modal-title" className="text-lg font-bold text-text sm:text-xl">{title}</h2>}
                {description && <p id="modal-description" className="mt-1 text-sm text-text-muted">{description}</p>}
              </div>
              {showCloseButton && (
                <Button variant="ghost" size="sm" onClick={onClose} className="shrink-0 p-2 hover:bg-surface-hover" aria-label="Close">
                  <X className="h-5 w-5" />
                </Button>
              )}
            </header>
          )}
          <div className="p-4 sm:p-6">{children}</div>
        </section>
      </div>
    </>,
    document.body
  )
}

interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'primary'
  loading?: boolean
}

export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', variant = 'danger', loading = false }: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p className="mb-6 text-text-muted">{message}</p>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose} disabled={loading}>{cancelText}</Button>
        <Button variant={variant} onClick={onConfirm} loading={loading}>{confirmText}</Button>
      </div>
    </Modal>
  )
}

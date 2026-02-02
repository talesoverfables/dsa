import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'

/**
 * Premium Toast Notification System
 * 
 * Design principles:
 * - Non-intrusive notifications with smooth animations
 * - Clear visual hierarchy with semantic colors
 * - Auto-dismiss with progress indicator option
 * - Accessible with proper ARIA attributes
 * - Supports stacking multiple toasts
 */

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface Toast {
  id: number
  message: string
  type: ToastType
  duration?: number
}

interface ToastContextType {
  show: (message: string, type?: ToastType, duration?: number) => void
  dismiss: (id: number) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

const toastConfig: Record<ToastType, { icon: React.ReactNode; classes: string }> = {
  success: {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    classes: 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200',
  },
  error: {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    classes: 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200',
  },
  warning: {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
    classes: 'bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200',
  },
  info: {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    classes: 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200',
  },
}

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([])

  const show = useCallback((message: string, type: ToastType = 'info', duration: number = 4000) => {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    setToasts((prev) => [...prev, { id, message, type, duration }])
  }, [])

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  useEffect(() => {
    if (toasts.length === 0) return
    
    const timers = toasts.map((t) =>
      setTimeout(() => dismiss(t.id), t.duration || 4000)
    )
    
    return () => timers.forEach(clearTimeout)
  }, [toasts, dismiss])

  return (
    <ToastContext.Provider value={{ show, dismiss }}>
      {children}
      {/* Toast container - positioned bottom right */}
      <div 
        className="fixed right-4 bottom-4 flex flex-col-reverse gap-3 z-50 pointer-events-none"
        role="region"
        aria-label="Notifications"
      >
        {toasts.map((toast, index) => {
          const config = toastConfig[toast.type]
          return (
            <div
              key={toast.id}
              className={`
                pointer-events-auto max-w-sm w-full px-4 py-3 rounded-xl shadow-lg border 
                flex items-start gap-3 animate-slide-in-right
                ${config.classes}
              `}
              role="alert"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Icon */}
              <div className="flex-shrink-0 mt-0.5">
                {config.icon}
              </div>
              
              {/* Message */}
              <p className="flex-1 text-sm font-medium leading-snug">
                {toast.message}
              </p>
              
              {/* Dismiss button */}
              <button
                onClick={() => dismiss(toast.id)}
                className="flex-shrink-0 p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors -mr-1 -mt-0.5"
                aria-label="Dismiss notification"
              >
                <svg className="w-4 h-4 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
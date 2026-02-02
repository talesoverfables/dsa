import React from 'react'

/**
 * Premium Spinner Component
 * 
 * Design principles:
 * - Clean, minimal design that works on any background
 * - Smooth rotation animation
 * - Flexible sizing with sensible defaults
 * - Can be used inline or as block element
 */

interface SpinnerProps {
  /** Size in pixels (default: 20) */
  size?: number
  /** Additional CSS classes */
  className?: string
  /** Color variant */
  variant?: 'light' | 'dark' | 'primary'
}

export const Spinner: React.FC<SpinnerProps> = ({ 
  size = 20, 
  className = '',
  variant = 'light'
}) => {
  const colorClasses = {
    light: 'text-white',
    dark: 'text-slate-700 dark:text-slate-300',
    primary: 'text-blue-600 dark:text-blue-400'
  }

  return (
    <svg
      className={`animate-spin ${colorClasses[variant]} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="status"
      aria-label="Loading"
    >
      <circle 
        cx="12" 
        cy="12" 
        r="10" 
        stroke="currentColor" 
        strokeWidth="3" 
        className="opacity-20" 
      />
      <path 
        d="M22 12a10 10 0 00-10-10" 
        stroke="currentColor" 
        strokeWidth="3" 
        strokeLinecap="round"
        className="opacity-90" 
      />
    </svg>
  )
}

/**
 * Full page loading overlay with spinner
 */
export const LoadingOverlay: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="fixed inset-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="flex flex-col items-center gap-4">
      <Spinner size={40} variant="primary" />
      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{message}</p>
    </div>
  </div>
)

/**
 * Inline loading state for buttons or small areas
 */
export const InlineLoader: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center gap-2 ${className}`}>
    <Spinner size={16} variant="dark" />
    <span className="text-sm text-slate-500 dark:text-slate-400">Loading...</span>
  </div>
)
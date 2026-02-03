'use client'

import { useAuth } from '@/lib/auth-store'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

/**
 * AuthGuard Component
 * 
 * Protects routes based on authentication status and user roles.
 * Shows a premium loading state while checking authentication.
 */
export function AuthGuard({ children, requiredRole }: { children: React.ReactNode; requiredRole?: string }) {
  const { user, token } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const publicPaths = ['/', '/login', '/signup']
    
    // Small delay to allow hydration
    const timer = setTimeout(() => {
      if (!token && !publicPaths.includes(pathname)) {
        router.push('/login')
        return
      }

      if (requiredRole && user?.role !== requiredRole) {
        // Redirect to appropriate dashboard based on role
        if (user?.role === 'student') {
          router.push('/student/dashboard')
        } else if (user?.role === 'faculty') {
          router.push('/faculty/dashboard')
        } else if (user?.role === 'club') {
          router.push('/club/dashboard')
        } else if (user?.role === 'dean' || user?.role === 'admin') {
          router.push('/admin/dashboard')
        } else {
          router.push('/')
        }
        return
      }
      
      setIsChecking(false)
    }, 100)

    return () => clearTimeout(timer)
  }, [token, user, pathname, router, requiredRole])

  // Show loading state while checking auth
  if (isChecking && !['/', '/login', '/signup'].includes(pathname)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          {/* Spinner */}
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-slate-200 dark:border-slate-700" />
            <div className="absolute inset-0 w-12 h-12 rounded-full border-4 border-transparent border-t-blue-500 animate-spin" />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Loading...
          </p>
        </div>
      </div>
    )
  }

  if (!token && !['/', '/login', '/signup'].includes(pathname)) {
    return null
  }

  return <>{children}</>
}

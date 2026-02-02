'use client'

import { useAuth } from '@/lib/auth-store'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect } from 'react'

export function AuthGuard({ children, requiredRole }: { children: React.ReactNode; requiredRole?: string }) {
  const { user, token } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const publicPaths = ['/', '/login', '/signup']
    
    if (!token && !publicPaths.includes(pathname)) {
      router.push('/login')
      return
    }

    if (requiredRole && user?.role !== requiredRole) {
      router.push('/')
    }
  }, [token, user, pathname, router, requiredRole])

  if (!token && !['/', '/login', '/signup'].includes(pathname)) {
    return null
  }

  return <>{children}</>
}

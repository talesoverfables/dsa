'use client'

import { useState } from 'react'
import { login } from '@/lib/api'
import { useAuth } from '@/lib/auth-store'
import { useTheme } from '@/lib/theme-provider'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

/**
 * Login Page - Premium Authentication Experience
 * 
 * Design principles:
 * - Clean, focused form with clear visual hierarchy
 * - Subtle background pattern for depth
 * - Modern input states with smooth transitions
 * - Clear error messaging with accessible colors
 * - Loading state with elegant spinner
 */
export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login: setAuth } = useAuth()
  const { theme } = useTheme()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      console.log('Attempting login with:', { email, password })
      const response = await login(email, password)
      console.log('Login response:', response)
      console.log('Response data:', response.data)

      const data = response.data

      // Check if login was successful
      if (!data.success) {
        throw new Error(data.message || 'Login failed')
      }

      const access_token = data.access_token
      const user_id = data.user_id

      if (!access_token) {
        throw new Error('No access token received from server')
      }

      if (!user_id) {
        throw new Error('No user ID received from server')
      }

      console.log('Login successful, token received')

      // Determine role from response or email - more robust logic
      let role = 'unknown'
      const emailLower = email.toLowerCase()
      
      // Check if the server returned user type (for clubs)
      if (data.type === 'club') {
        role = 'club'
      } else if (data.type === 'student') {
        role = 'student'
      } else if (data.type === 'authority') {
        // Authority users - check role from response
        const serverRole = data.role?.toLowerCase()
        if (serverRole === 'dean' || serverRole === 'admin') {
          role = 'dean'
        } else if (serverRole === 'faculty') {
          role = 'faculty'
        } else {
          role = 'dean'
        }
      } else if (emailLower.includes('dean') || emailLower.includes('admin')) {
        role = 'dean'
      } else if (emailLower.endsWith('@rvce.edu.in')) {
        // Check if it looks like a student email (has dot and numbers)
        const parts = emailLower.split('@')[0]
        if (parts.includes('.') && /\d/.test(parts)) {
          role = 'student'
        } else {
          role = 'dean'
        }
      }

      console.log('Email parts analysis:', { email: emailLower, parts: emailLower.split('@')[0], hasDot: emailLower.includes('.'), hasNumber: /\d/.test(emailLower), determinedRole: role })

      console.log('Determined role:', role)

      setAuth(
        {
          id: user_id,
          email,
          role: role as any,
        },
        access_token
      )

      console.log('Auth state after login:', { user: { id: user_id, email, role }, token: access_token ? 'present' : 'missing' })

      // Small delay to ensure auth state is updated
      setTimeout(() => {
        console.log('Attempting navigation to role:', role)
        // Redirect based on role
        if (role === 'student') {
          console.log('Navigating to student dashboard')
          router.push('/student/dashboard')
        } else if (role === 'faculty') {
          console.log('Navigating to faculty dashboard')
          router.push('/faculty/dashboard')
        } else if (role === 'club') {
          console.log('Navigating to club dashboard')
          router.push('/club/dashboard')
        } else if (role === 'dean') {
          console.log('Navigating to admin dashboard')
          router.push('/admin/dashboard')
        } else {
          console.log('Navigating to home (unknown role)')
          router.push('/')
        }
      }, 100)
    } catch (err: any) {
      console.error('Login error:', err)
      console.error('Error response:', err.response)

      // Handle different error scenarios
      if (err.response?.status === 401 || err.response?.status === 400) {
        setError('Incorrect username or password')
      } else {
        setError(err.response?.data?.message || err.response?.data?.detail || err.message || 'Login failed')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-slate-50 dark:bg-slate-950">
      {/* Background pattern */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      
      {/* Decorative gradient orbs */}
      <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-blue-400/10 dark:bg-blue-500/5 rounded-full blur-3xl" />
      <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-purple-400/10 dark:bg-purple-500/5 rounded-full blur-3xl" />

      <div className="relative w-full max-w-md animate-fade-in-up">
        {/* Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl dark:shadow-2xl p-8 border border-slate-200 dark:border-slate-800">
          {/* Header */}
          <div className="text-center mb-8">
            {/* Logo */}
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/25 mb-4">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Welcome back</h1>
            <p className="text-slate-500 dark:text-slate-400">Sign in to your account</p>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 animate-fade-in">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-5 h-5 text-red-500">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email field */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@rvce.edu.in"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                required
                autoComplete="email"
              />
            </div>

            {/* Password field */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                required
                autoComplete="current-password"
              />
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-400 disabled:to-slate-400 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 disabled:shadow-none hover:-translate-y-0.5 active:translate-y-0 disabled:transform-none flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Signing in...</span>
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400">
                New to RVCE Portal?
              </span>
            </div>
          </div>

          {/* Sign up link */}
          <Link
            href="/signup"
            className="block w-full py-3 px-4 text-center font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all duration-200"
          >
            Create an account
          </Link>

          {/* Test account info */}
          <div className="mt-8 p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Test Accounts</p>
            </div>
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <p>
                <span className="font-medium text-slate-700 dark:text-slate-300">Student:</span>{' '}
                <code className="px-2 py-0.5 bg-white dark:bg-slate-900 rounded text-blue-600 dark:text-blue-400 font-mono">
                  test.cs23@rvce.edu.in
                </code>
              </p>
              <p className="text-slate-500 dark:text-slate-500">Use the password set during signup</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-slate-500 dark:text-slate-500 mt-6">
          © {new Date().getFullYear()} RVCE Dean Student Affairs Portal
        </p>
      </div>
    </div>
  )
}

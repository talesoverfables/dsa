'use client'

import { useState } from 'react'
import { login } from '@/lib/api'
import { useAuth } from '@/lib/auth-store'
import { useTheme } from '@/lib/theme-provider'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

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

      // Determine role from email - more robust logic
      let role = 'unknown'
      const emailLower = email.toLowerCase()

      if (emailLower.includes('dean') || emailLower.includes('admin')) {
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-8 border border-slate-200 dark:border-slate-700">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-block p-3 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
              <span className="text-2xl">🔐</span>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">Login</h1>
            <p className="text-slate-600 dark:text-slate-400">Welcome back to RVCE Portal</p>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-4 text-sm">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student.cs23@rvce.edu.in"
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white transition"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white transition"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-400 disabled:to-slate-400 text-white font-semibold py-3 px-4 rounded-lg transition transform hover:scale-105 active:scale-95"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Logging in...
                </span>
              ) : (
                'Login'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-300 dark:border-slate-600" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400">Or</span>
            </div>
          </div>

          {/* Sign Up Link */}
          <p className="text-center text-slate-600 dark:text-slate-400">
            Don't have an account?{' '}
            <Link href="/signup" className="text-blue-600 dark:text-blue-400 hover:underline font-semibold">
              Sign Up
            </Link>
          </p>

          {/* Demo Info */}
          <div className="mt-8 p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm">
            <p className="font-semibold text-slate-900 dark:text-white mb-3">📝 Test Account</p>
            <div className="space-y-2 text-xs">
              <p className="text-slate-700 dark:text-slate-300">
                <span className="font-medium">Student:</span> <code className="bg-white dark:bg-slate-900 px-2 py-1 rounded text-blue-600 dark:text-blue-400">test.cs23@rvce.edu.in</code>
              </p>
              <p className="text-slate-700 dark:text-slate-300">
                <span className="font-medium">Faculty:</span> <code className="bg-white dark:bg-slate-900 px-2 py-1 rounded text-blue-600 dark:text-blue-400">john@rvce.edu.in</code>
              </p>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">Use the password you set during signup</p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-6">
          RVCE Dean Student Affairs Portal © 2024
        </p>
      </div>
    </div>
  )
}

'use client'

import { useAuth } from '@/lib/auth-store'
import { useTheme } from '@/lib/theme-provider'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export function Navbar() {
  const { user, token, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  return (
    <nav className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-lg border-b border-slate-200 dark:border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            RVCE Portal
          </Link>

          <div className="flex items-center gap-6">
            {token && user ? (
              <>
                <span className="text-sm text-slate-600 dark:text-slate-300">{user.email}</span>
                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 rounded-full text-xs font-semibold">
                  {user.role.toUpperCase()}
                </span>
                {user.role === 'student' && (
                  <>
                    <Link href="/student/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition">
                      Dashboard
                    </Link>
                    <Link href="/student/activities" className="text-slate-600 dark:text-slate-300 hover:text-green-600 dark:hover:text-green-400 transition">
                      🏆 Activities
                    </Link>
                  </>
                )}
                {user.role === 'faculty' && (
                  <Link href="/faculty/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition">
                    Dashboard
                  </Link>
                )}
                {(user.role === 'admin' || user.role === 'dean') && (
                  <>
                    <Link href="/admin/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition">
                      Grievances
                    </Link>
                    <Link href="/admin/activities" className="text-slate-600 dark:text-slate-300 hover:text-green-600 dark:hover:text-green-400 transition">
                      🏆 Activities
                    </Link>
                  </>
                )}
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                  title="Toggle theme"
                >
                  {theme === 'light' ? '🌙' : '☀️'}
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition">
                  Login
                </Link>
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                  title="Toggle theme"
                >
                  {theme === 'light' ? '🌙' : '☀️'}
                </button>
                <Link href="/signup" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

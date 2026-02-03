'use client'

import { useAuth } from '@/lib/auth-store'
import { useTheme } from '@/lib/theme-provider'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'

/**
 * Premium Navbar Component
 * 
 * Design principles:
 * - Glassmorphism effect for modern, floating appearance
 * - Subtle backdrop blur for depth
 * - Smooth micro-interactions on all interactive elements
 * - Clear visual hierarchy with proper spacing
 * - Mobile-responsive with hamburger menu
 */
export function Navbar() {
  const { user, token, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const router = useRouter()
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Add scroll listener for navbar background effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = () => {
    logout()
    router.push('/')
    setMobileMenuOpen(false)
  }

  // Navigation link component with active state
  const NavLink = ({ href, children }: { href: string; children: React.ReactNode }) => {
    const isActive = pathname === href
    return (
      <Link
        href={href}
        onClick={() => setMobileMenuOpen(false)}
        className={`
          relative px-3 py-2 text-sm font-medium rounded-lg
          transition-all duration-200 ease-out
          ${isActive 
            ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10' 
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }
        `}
      >
        {children}
        {/* Active indicator line */}
        {isActive && (
          <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" />
        )}
      </Link>
    )
  }

  return (
    <>
      <nav 
        className={`
          sticky top-0 z-50 w-full
          transition-all duration-300 ease-out
          ${scrolled 
            ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-700/50 shadow-sm' 
            : 'bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800'
          }
        `}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link 
              href="/" 
              className="flex items-center gap-2 group"
            >
              {/* Logo mark */}
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/40 transition-all duration-300 group-hover:scale-105">
                <span className="text-white font-bold text-sm">R</span>
              </div>
              <span className="text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                RVCE Portal
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {token && user ? (
                <>
                  {/* Role-based navigation links */}
                  {user.role === 'student' && (
                    <>
                      <NavLink href="/student/dashboard">Dashboard</NavLink>
                      <NavLink href="/student/activities">
                        <span className="flex items-center gap-1.5">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Activities
                        </span>
                      </NavLink>
                    </>
                  )}
                  {user.role === 'faculty' && (
                    <NavLink href="/faculty/dashboard">Dashboard</NavLink>
                  )}
                  {user.role === 'club' && (
                    <>
                      <NavLink href="/club/dashboard">Dashboard</NavLink>
                      <NavLink href="/club/members">
                        <span className="flex items-center gap-1.5">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                          Members
                        </span>
                      </NavLink>
                      <NavLink href="/club/activities">
                        <span className="flex items-center gap-1.5">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          Activities
                        </span>
                      </NavLink>
                    </>
                  )}
                  {(user.role === 'admin' || user.role === 'dean') && (
                    <>
                      <NavLink href="/admin/dashboard">Grievances</NavLink>
                      <NavLink href="/admin/activities">
                        <span className="flex items-center gap-1.5">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Activities
                        </span>
                      </NavLink>
                    </>
                  )}

                  {/* Separator */}
                  <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-2" />

                  {/* User info */}
                  <div className="flex items-center gap-3 pl-2">
                    <div className="flex flex-col items-end">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-200 max-w-[150px] truncate">
                        {user.email.split('@')[0]}
                      </span>
                      <span className={`
                        text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-md
                        ${user.role === 'dean' || user.role === 'admin' 
                          ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' 
                          : user.role === 'faculty'
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                          : user.role === 'club'
                          ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
                          : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        }
                      `}>
                        {user.role}
                      </span>
                    </div>

                    {/* Theme toggle */}
                    <button
                      onClick={toggleTheme}
                      className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-200 hover:scale-105 active:scale-95"
                      title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                    >
                      {theme === 'light' ? (
                        <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                      )}
                    </button>

                    {/* Logout button */}
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
                    >
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <NavLink href="/login">Login</NavLink>
                  
                  {/* Theme toggle */}
                  <button
                    onClick={toggleTheme}
                    className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-200 hover:scale-105 active:scale-95"
                    title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                  >
                    {theme === 'light' ? (
                      <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    )}
                  </button>

                  <Link 
                    href="/signup" 
                    className="ml-2 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-lg transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-105 active:scale-95"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <svg className="w-6 h-6 text-slate-600 dark:text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 animate-fade-in-down">
            <div className="px-4 py-4 space-y-2">
              {token && user ? (
                <>
                  {/* User info */}
                  <div className="pb-3 mb-3 border-b border-slate-200 dark:border-slate-700">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{user.email}</p>
                    <span className={`
                      inline-block mt-1 text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md
                      ${user.role === 'dean' || user.role === 'admin' 
                        ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' 
                        : user.role === 'faculty'
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                        : user.role === 'club'
                        ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
                        : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                      }
                    `}>
                      {user.role}
                    </span>
                  </div>

                  {user.role === 'student' && (
                    <>
                      <NavLink href="/student/dashboard">Dashboard</NavLink>
                      <NavLink href="/student/activities">Activities</NavLink>
                    </>
                  )}
                  {user.role === 'faculty' && (
                    <NavLink href="/faculty/dashboard">Dashboard</NavLink>
                  )}
                  {user.role === 'club' && (
                    <>
                      <NavLink href="/club/dashboard">Dashboard</NavLink>
                      <NavLink href="/club/members">Members</NavLink>
                      <NavLink href="/club/activities">Activities</NavLink>
                    </>
                  )}
                  {(user.role === 'admin' || user.role === 'dean') && (
                    <>
                      <NavLink href="/admin/dashboard">Grievances</NavLink>
                      <NavLink href="/admin/activities">Activities</NavLink>
                    </>
                  )}

                  <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2">
                    <button
                      onClick={toggleTheme}
                      className="flex-1 flex items-center justify-center gap-2 p-2 rounded-lg bg-slate-100 dark:bg-slate-800"
                    >
                      {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
                    </button>
                    <button
                      onClick={handleLogout}
                      className="flex-1 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 dark:bg-red-900/20 rounded-lg"
                    >
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <NavLink href="/login">Login</NavLink>
                  <Link 
                    href="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full text-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg"
                  >
                    Sign Up
                  </Link>
                  <button
                    onClick={toggleTheme}
                    className="w-full flex items-center justify-center gap-2 p-2 rounded-lg bg-slate-100 dark:bg-slate-800 mt-2"
                  >
                    {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  )
}

'use client'

import { useAuth } from '@/lib/auth-store'
import { useTheme } from '@/lib/theme-provider'
import Link from 'next/link'

export default function Home() {
  const { user, token } = useAuth()
  const { theme } = useTheme()

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-slate-800 py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            RVCE Dean Student Affairs Portal
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto">
            AI-powered grievance management system with efficient resolution tracking
          </p>

          {!token ? (
            <div className="flex gap-4 justify-center flex-wrap">
              <Link
                href="/login"
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition transform hover:scale-105 active:scale-95 shadow-lg"
              >
                Login →
              </Link>
              <Link
                href="/signup"
                className="px-8 py-4 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-semibold rounded-lg transition transform hover:scale-105 active:scale-95 shadow-lg"
              >
                Create Account
              </Link>
            </div>
          ) : (
            <div className="flex gap-4 justify-center flex-wrap">
              {user?.role === 'student' && (
                <Link
                  href="/student/dashboard"
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition transform hover:scale-105 active:scale-95 shadow-lg"
                >
                  Go to Dashboard →
                </Link>
              )}
              {user?.role === 'faculty' && (
                <Link
                  href="/faculty/dashboard"
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition transform hover:scale-105 active:scale-95 shadow-lg"
                >
                  View Assignments →
                </Link>
              )}
              {(user?.role === 'admin' || user?.role === 'dean') && (
                <Link
                  href="/admin/dashboard"
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition transform hover:scale-105 active:scale-95 shadow-lg"
                >
                  Admin Dashboard →
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 py-20">
        <h2 className="text-4xl font-bold text-center mb-16 text-slate-900 dark:text-white">Key Features</h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 shadow-lg border border-slate-200 dark:border-slate-700 hover:shadow-2xl transition transform hover:-translate-y-1">
            <div className="inline-block p-4 bg-blue-100 dark:bg-blue-900 rounded-lg mb-4">
              <span className="text-3xl">📝</span>
            </div>
            <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Submit Grievances</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Students can easily submit grievances about hostel, WiFi, fees, and other issues with real-time tracking and status updates.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 shadow-lg border border-slate-200 dark:border-slate-700 hover:shadow-2xl transition transform hover:-translate-y-1">
            <div className="inline-block p-4 bg-purple-100 dark:bg-purple-900 rounded-lg mb-4">
              <span className="text-3xl">🤖</span>
            </div>
            <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">AI Categorization</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Automatic classification of grievances using machine learning models for faster processing and better organization.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 shadow-lg border border-slate-200 dark:border-slate-700 hover:shadow-2xl transition transform hover:-translate-y-1">
            <div className="inline-block p-4 bg-green-100 dark:bg-green-900 rounded-lg mb-4">
              <span className="text-3xl">📊</span>
            </div>
            <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Analytics & Reporting</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Comprehensive dashboard with metrics, trends, and insights into grievance resolution rates and statistics.
            </p>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      {/* <div className="bg-slate-100 dark:bg-slate-900 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold text-blue-600">24/7</p>
              <p className="text-slate-600 dark:text-slate-400 mt-2">Available Anytime</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-purple-600">100%</p>
              <p className="text-slate-600 dark:text-slate-400 mt-2">Secure & Private</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-green-600">Fast</p>
              <p className="text-slate-600 dark:text-slate-400 mt-2">Quick Resolution</p>
            </div>
          </div>
        </div>
      </div> */}

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 py-16 px-4 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Get Started?</h2>
          <p className="text-lg mb-8 text-blue-100">
            Join thousands of students managing their grievances efficiently
          </p>
          {!token && (
            <Link
              href="/signup"
              className="inline-block px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition transform hover:scale-105 active:scale-95"
            >
              Create Your Account Now
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-store'
import { AuthGuard } from '@/components/AuthGuard'
import { getAssignedGrievances, updateGrievanceStatus } from '@/lib/api'
import { useTheme } from '@/lib/theme-provider'

/**
 * Faculty Dashboard - Premium Design
 * 
 * Design principles:
 * - Clean data table with clear visual hierarchy
 * - Status filters with active states
 * - Action buttons with clear intent
 * - Smooth animations and transitions
 */
export default function FacultyDashboard() {
  const { user, token } = useAuth()
  const { theme } = useTheme()
  const [grievances, setGrievances] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [actionLoading, setActionLoading] = useState<number | null>(null)

  useEffect(() => {
    fetchGrievances()
  }, [token])

  const fetchGrievances = async () => {
    if (!token) return

    try {
      const res = await getAssignedGrievances()
      setGrievances(res.data.grievances || [])
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load grievances')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (grievanceId: number, newStatus: string) => {
    setActionLoading(grievanceId)
    try {
      await updateGrievanceStatus(grievanceId, newStatus)
      await fetchGrievances()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update status')
    } finally {
      setActionLoading(null)
    }
  }

  const filteredGrievances =
    filter === 'all'
      ? grievances
      : grievances.filter((g) => g.status === filter)

  // Status configuration
  const getStatusConfig = (status: string) => {
    const configs: Record<string, { bg: string; text: string; label: string }> = {
      resolved: { bg: 'bg-emerald-50 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-300', label: 'Resolved' },
      assigned: { bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-300', label: 'Assigned' },
    }
    return configs[status] || { bg: 'bg-slate-50 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300', label: status }
  }

  // Filter tabs configuration
  const filterTabs = [
    { value: 'all', label: 'All', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg> },
    { value: 'assigned', label: 'Pending', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
    { value: 'resolved', label: 'Resolved', icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> },
  ]

  // Stats
  const stats = [
    { label: 'Total Assigned', value: grievances.length, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/30' },
    { label: 'Pending', value: grievances.filter(g => g.status === 'assigned').length, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/30' },
    { label: 'Resolved', value: grievances.filter(g => g.status === 'resolved').length, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
  ]

  return (
    <AuthGuard requiredRole="faculty">
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page Header */}
          <div className="mb-8 animate-fade-in-up">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              Faculty Dashboard
            </h1>
            <p className="text-slate-500 dark:text-slate-400">
              Manage and resolve assigned grievances.
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {stats.map((stat, index) => (
              <div 
                key={stat.label}
                className={`p-6 rounded-2xl border border-slate-200 dark:border-slate-800 ${stat.bg} animate-fade-in-up`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{stat.label}</p>
                <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 animate-fade-in">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p>
              </div>
            </div>
          )}

          {/* Main Content Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden animate-fade-in-up" style={{ animationDelay: '150ms' }}>
            {/* Card Header with Filters */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Assigned Grievances
                </h2>
                
                {/* Filter Tabs */}
                <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  {filterTabs.map((tab) => (
                    <button
                      key={tab.value}
                      onClick={() => setFilter(tab.value)}
                      className={`
                        flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200
                        ${filter === tab.value 
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }
                      `}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Table Content */}
            <div className="overflow-x-auto">
              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full border-4 border-slate-200 dark:border-slate-700" />
                    <div className="absolute inset-0 w-10 h-10 rounded-full border-4 border-transparent border-t-blue-500 animate-spin" />
                  </div>
                </div>
              ) : filteredGrievances.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">No grievances to display</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Grievance
                      </th>
                      <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Student
                      </th>
                      <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="text-right py-4 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredGrievances.map((grievance, index) => {
                      const statusConfig = getStatusConfig(grievance.status)
                      return (
                        <tr
                          key={grievance.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors animate-fade-in-up"
                          style={{ animationDelay: `${index * 30}ms` }}
                        >
                          <td className="py-4 px-6">
                            <div className="max-w-md">
                              <p className="font-medium text-slate-900 dark:text-white truncate">
                                {grievance.title}
                              </p>
                              <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">
                                {grievance.description}
                              </p>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              {grievance.student_name || 'Unknown'}
                            </p>
                          </td>
                          <td className="py-4 px-6">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                              {statusConfig.label}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            {grievance.status !== 'resolved' && (
                              <button
                                onClick={() => handleStatusUpdate(grievance.id, 'resolved')}
                                disabled={actionLoading === grievance.id}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                              >
                                {actionLoading === grievance.id ? (
                                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                  </svg>
                                ) : (
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                                Mark Resolved
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}

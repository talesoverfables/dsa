'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-store'
import { AuthGuard } from '@/components/AuthGuard'
import { getAssignedGrievances, updateGrievanceStatus } from '@/lib/api'
import { useTheme } from '@/lib/theme-provider'

export default function FacultyDashboard() {
  const { user, token } = useAuth()
  const { theme } = useTheme()
  const [grievances, setGrievances] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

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
    try {
      await updateGrievanceStatus(grievanceId, newStatus)
      await fetchGrievances()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update status')
    }
  }

  const filteredGrievances =
    filter === 'all'
      ? grievances
      : grievances.filter((g) => g.status === filter)

  return (
    <AuthGuard requiredRole="faculty">
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-8">
            👨‍🏫 Faculty Dashboard
          </h1>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-6 flex items-start gap-2">
              <span className="text-xl">❌</span>
              <span>{error}</span>
            </div>
          )}

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-8 border border-slate-100 dark:border-slate-700">
            <div className="flex justify-between items-center mb-8 gap-4 flex-wrap">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                📋 Assigned Grievances ({grievances.length})
              </h2>
              <div className="flex gap-2">
                {['all', 'assigned', 'resolved'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-4 py-2 rounded-lg font-semibold transition ${
                      filter === status
                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-slate-300 dark:hover:bg-slate-600'
                    }`}
                  >
                    {status === 'all' ? '📌 All' : status === 'assigned' ? '⏳ Assigned' : '✅ Resolved'}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="inline-block w-8 h-8 border-3 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : filteredGrievances.length === 0 ? (
              <p className="text-slate-600 dark:text-slate-300 text-center py-12">
                📭 No grievances to display.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-slate-300 dark:border-slate-600">
                      <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        Title
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        Student Name
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGrievances.map((grievance) => (
                      <tr
                        key={grievance.id}
                        className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition"
                      >
                        <td className="py-4 px-4">
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {grievance.title}
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {grievance.description?.substring(0, 60)}...
                            </p>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-slate-600 dark:text-slate-300 font-mono">
                          {grievance.student_name}
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              grievance.status === 'resolved'
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                                : 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
                            }`}
                          >
                            {grievance.status?.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          {grievance.status !== 'resolved' && (
                            <button
                              onClick={() =>
                                handleStatusUpdate(grievance.id, 'resolved')
                              }
                              className="px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white text-sm font-semibold rounded-lg transition duration-200 transform hover:scale-105 shadow-md"
                            >
                              ✅ Mark Resolved
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}

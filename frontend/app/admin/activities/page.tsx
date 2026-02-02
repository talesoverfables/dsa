'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-store'
import { AuthGuard } from '@/components/AuthGuard'
import {
  getActivityCategories,
  getActivitiesList,
  getActivityOverview,
  getYearWiseStats,
  getBranchWiseStats,
  getActivityLeaderboard,
  getActivityWiseStats,
  getPendingApprovals,
  approveActivity,
  batchApproveActivities,
  searchStudentsForActivity,
  getStudentActivityDetails,
  assignActivityPoints,
  getAtRiskStudents,
} from '@/lib/api'
import { useTheme } from '@/lib/theme-provider'
import { ToastProvider, useToast } from '@/components/Toast'
import { Spinner } from '@/components/Spinner'

export default function ActivityDashboard() {
  return (
    <AuthGuard requiredRole="dean">
      <ToastProvider>
        <ActivityDashboardInner />
      </ToastProvider>
    </AuthGuard>
  )
}

function ActivityDashboardInner() {
  const { user, token } = useAuth()
  const { theme } = useTheme()
  const { show } = useToast()

  // Tab state
  const [activeTab, setActiveTab] = useState<'overview' | 'approvals' | 'students' | 'analytics' | 'assign'>('overview')

  // Data states
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [overview, setOverview] = useState<any>(null)
  const [categories, setCategories] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [yearWise, setYearWise] = useState<any[]>([])
  const [branchWise, setBranchWise] = useState<any[]>([])
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [activityWise, setActivityWise] = useState<any[]>([])
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([])
  const [atRiskStudents, setAtRiskStudents] = useState<any[]>([])

  // Filters
  const [yearFilter, setYearFilter] = useState<number | null>(null)
  const [branchFilter, setBranchFilter] = useState<string | null>(null)
  const [categoryFilter, setCategoryFilter] = useState<number | null>(null)

  // Search
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [searchLoading, setSearchLoading] = useState(false)

  // Student details modal
  const [selectedStudent, setSelectedStudent] = useState<any>(null)
  const [studentDetails, setStudentDetails] = useState<any>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)

  // Assign points modal
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [assignUsn, setAssignUsn] = useState('')
  const [assignActivityId, setAssignActivityId] = useState<number | null>(null)
  const [assignPoints, setAssignPoints] = useState<number>(0)
  const [assignHours, setAssignHours] = useState<number>(2)
  const [assignDescription, setAssignDescription] = useState('')
  const [assignRemarks, setAssignRemarks] = useState('')
  const [assignLoading, setAssignLoading] = useState(false)

  // Batch approval
  const [selectedApprovals, setSelectedApprovals] = useState<number[]>([])
  const [batchLoading, setBatchLoading] = useState(false)

  useEffect(() => {
    if (token) {
      fetchInitialData()
    }
  }, [token])

  const fetchInitialData = async () => {
    setLoading(true)
    try {
      const [
        overviewRes,
        categoriesRes,
        activitiesRes,
        yearWiseRes,
        pendingRes,
        leaderboardRes
      ] = await Promise.all([
        getActivityOverview(),
        getActivityCategories(),
        getActivitiesList(),
        getYearWiseStats(),
        getPendingApprovals(),
        getActivityLeaderboard(undefined, undefined, 10)
      ])

      setOverview(overviewRes.data)
      setCategories(categoriesRes.data.categories || [])
      setActivities(activitiesRes.data.activities || [])
      setYearWise(yearWiseRes.data.year_wise_stats || [])
      setPendingApprovals(pendingRes.data.pending_approvals || [])
      setLeaderboard(leaderboardRes.data.leaderboard || [])
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const fetchBranchWise = async (year?: number) => {
    try {
      const res = await getBranchWiseStats(year || undefined)
      setBranchWise(res.data.branch_wise_stats || [])
    } catch (err: any) {
      console.error('Failed to load branch-wise stats:', err)
    }
  }

  const fetchActivityWise = async (categoryId?: number) => {
    try {
      const res = await getActivityWiseStats(categoryId || undefined)
      setActivityWise(res.data.activity_wise_stats || [])
    } catch (err: any) {
      console.error('Failed to load activity-wise stats:', err)
    }
  }

  const fetchAtRiskStudents = async (year?: number) => {
    try {
      const res = await getAtRiskStudents(year || undefined, 20)
      setAtRiskStudents(res.data.at_risk_students || [])
    } catch (err: any) {
      console.error('Failed to load at-risk students:', err)
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    setSearchLoading(true)
    try {
      const res = await searchStudentsForActivity(
        searchQuery,
        yearFilter || undefined,
        branchFilter || undefined,
        undefined,
        20
      )
      setSearchResults(res.data.students || [])
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Search failed')
    } finally {
      setSearchLoading(false)
    }
  }

  const handleViewStudent = async (usn: string) => {
    setDetailsLoading(true)
    try {
      const res = await getStudentActivityDetails(usn)
      setStudentDetails(res.data)
      setSelectedStudent(usn)
    } catch (err: any) {
      show('Failed to load student details', 'error')
    } finally {
      setDetailsLoading(false)
    }
  }

  const handleApprove = async (participationId: number, action: 'approve' | 'reject', points?: number) => {
    try {
      await approveActivity(participationId, action, undefined, points)
      show(`Activity ${action === 'approve' ? 'approved' : 'rejected'} successfully`, 'success')
      // Refresh pending approvals
      const res = await getPendingApprovals()
      setPendingApprovals(res.data.pending_approvals || [])
    } catch (err: any) {
      show(err.response?.data?.detail || `Failed to ${action} activity`, 'error')
    }
  }

  const handleBatchApprove = async (action: 'approve' | 'reject') => {
    if (selectedApprovals.length === 0) {
      show('Please select activities to approve/reject', 'info')
      return
    }
    setBatchLoading(true)
    try {
      await batchApproveActivities(selectedApprovals, action)
      show(`${selectedApprovals.length} activities ${action === 'approve' ? 'approved' : 'rejected'}`, 'success')
      setSelectedApprovals([])
      const res = await getPendingApprovals()
      setPendingApprovals(res.data.pending_approvals || [])
    } catch (err: any) {
      show(err.response?.data?.detail || `Failed to batch ${action}`, 'error')
    } finally {
      setBatchLoading(false)
    }
  }

  const handleAssignPoints = async () => {
    if (!assignUsn || !assignActivityId || assignPoints <= 0) {
      show('Please fill all required fields', 'info')
      return
    }
    setAssignLoading(true)
    try {
      await assignActivityPoints(
        assignUsn,
        assignActivityId,
        assignPoints,
        assignHours,
        assignDescription || undefined,
        assignRemarks || undefined
      )
      show('Points assigned successfully', 'success')
      setShowAssignModal(false)
      resetAssignForm()
      // Refresh overview
      const res = await getActivityOverview()
      setOverview(res.data)
    } catch (err: any) {
      show(err.response?.data?.detail || 'Failed to assign points', 'error')
    } finally {
      setAssignLoading(false)
    }
  }

  const resetAssignForm = () => {
    setAssignUsn('')
    setAssignActivityId(null)
    setAssignPoints(0)
    setAssignHours(2)
    setAssignDescription('')
    setAssignRemarks('')
  }

  const toggleApprovalSelection = (id: number) => {
    if (selectedApprovals.includes(id)) {
      setSelectedApprovals(selectedApprovals.filter(i => i !== id))
    } else {
      setSelectedApprovals([...selectedApprovals, id])
    }
  }

  const selectAllApprovals = () => {
    if (selectedApprovals.length === pendingApprovals.length) {
      setSelectedApprovals([])
    } else {
      setSelectedApprovals(pendingApprovals.map((p: any) => p.id))
    }
  }

  // Category colors for display
  const categoryColors: Record<string, string> = {
    'Rural Outreach & Community Services': 'bg-green-500',
    'Social Service Activities': 'bg-blue-500',
    'Sustainability & Environment': 'bg-emerald-500',
    'Technical Skills & Innovation': 'bg-purple-500',
    'Entrepreneurship Development': 'bg-orange-500'
  }

  const categoryIcons: Record<string, string> = {
    'Rural Outreach & Community Services': '🌾',
    'Social Service Activities': '🤝',
    'Sustainability & Environment': '🌱',
    'Technical Skills & Innovation': '⚡',
    'Entrepreneurship Development': '🚀'
  }

  if (loading) {
    return (
      <AuthGuard requiredRole="dean">
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
          <Spinner />
        </div>
      </AuthGuard>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 dark:from-green-400 dark:to-blue-400 bg-clip-text text-transparent">
            🏆 AICTE Activity Points Management
          </h1>
          <button
            onClick={() => setShowAssignModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold rounded-lg shadow-lg transition transform hover:scale-105"
          >
            ➕ Assign Points
          </button>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-6">
            ❌ {error}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {[
            { key: 'overview', label: '📊 Overview', icon: '📊' },
            { key: 'approvals', label: `📋 Pending (${pendingApprovals.length})`, icon: '📋' },
            { key: 'students', label: '👥 Students', icon: '👥' },
            { key: 'analytics', label: '📈 Analytics', icon: '📈' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key as any)
                if (tab.key === 'analytics') {
                  fetchBranchWise()
                  fetchActivityWise()
                  fetchAtRiskStudents()
                }
              }}
              className={`px-5 py-3 rounded-lg font-semibold transition ${
                activeTab === tab.key
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && overview && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid md:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
                <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">👥 Total Students</h3>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{overview.total_students || 0}</p>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
                <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">🎯 Students with Points</h3>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400">{overview.students_with_points || 0}</p>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
                <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">⭐ Total Points Awarded</h3>
                <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{overview.total_points_awarded || 0}</p>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
                <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">✅ Approved Activities</h3>
                <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{overview.total_approved_participations || 0}</p>
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">📚 AICTE Activity Categories</h2>
              <div className="grid md:grid-cols-5 gap-4">
                {categories.map((cat: any) => (
                  <div
                    key={cat.id}
                    className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4 border border-slate-200 dark:border-slate-600"
                  >
                    <div className="text-3xl mb-2">{categoryIcons[cat.name] || '📌'}</div>
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-1">{cat.name}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">Max: {cat.max_points} pts | Min: {cat.min_hours}h</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Year-wise Summary */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">📅 Year-wise Summary</h2>
              <div className="grid md:grid-cols-4 gap-4">
                {yearWise.map((y: any) => (
                  <div
                    key={y.year}
                    className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700"
                  >
                    <h3 className="font-bold text-slate-900 dark:text-white">Year {y.year}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{y.total_students} students</p>
                    <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{y.total_points || 0} points</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Avg: {y.avg_points?.toFixed(1) || 0} pts/student</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Top 10 Leaderboard */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">🏆 Top 10 Students</h2>
              {leaderboard.length === 0 ? (
                <p className="text-slate-600 dark:text-slate-400">No data yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-slate-200 dark:border-slate-600">
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Rank</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">USN</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Name</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Branch</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Year</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Total Points</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboard.map((s: any, idx: number) => (
                        <tr key={s.usn} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                          <td className="py-3 px-4">
                            {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-900 dark:text-white">{s.usn}</td>
                          <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{s.name}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{s.department_code}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{s.current_year}</td>
                          <td className="py-3 px-4 font-bold text-green-600 dark:text-green-400">{s.total_points}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Pending Approvals Tab */}
        {activeTab === 'approvals' && (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                📋 Pending Approvals ({pendingApprovals.length})
              </h2>
              {pendingApprovals.length > 0 && (
                <div className="flex gap-3">
                  <button
                    onClick={selectAllApprovals}
                    className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition"
                  >
                    {selectedApprovals.length === pendingApprovals.length ? '☐ Deselect All' : '☑ Select All'}
                  </button>
                  <button
                    onClick={() => handleBatchApprove('approve')}
                    disabled={batchLoading || selectedApprovals.length === 0}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-green-400 transition"
                  >
                    {batchLoading ? '⏳' : '✅'} Approve Selected ({selectedApprovals.length})
                  </button>
                  <button
                    onClick={() => handleBatchApprove('reject')}
                    disabled={batchLoading || selectedApprovals.length === 0}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-red-400 transition"
                  >
                    {batchLoading ? '⏳' : '❌'} Reject Selected
                  </button>
                </div>
              )}
            </div>

            {pendingApprovals.length === 0 ? (
              <p className="text-slate-600 dark:text-slate-400 text-center py-8">
                ✅ No pending approvals. All caught up!
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-slate-200 dark:border-slate-600">
                      <th className="text-left py-3 px-4">
                        <input
                          type="checkbox"
                          checked={selectedApprovals.length === pendingApprovals.length}
                          onChange={selectAllApprovals}
                          className="w-4 h-4"
                        />
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">USN</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Student</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Activity</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Hours</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Points</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingApprovals.map((p: any) => (
                      <tr key={p.id} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={selectedApprovals.includes(p.id)}
                            onChange={() => toggleApprovalSelection(p.id)}
                            className="w-4 h-4"
                          />
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-900 dark:text-white">{p.usn}</td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{p.student_name}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{p.activity_name}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{p.hours_spent}h</td>
                        <td className="py-3 px-4 font-bold text-purple-600 dark:text-purple-400">{p.points_earned || '-'}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            p.approval_status === 'pending' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300' :
                            p.approval_status === 'mentor_approved' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300' :
                            'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300'
                          }`}>
                            {p.approval_status?.replace('_', ' ').toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 dark:text-slate-400 text-sm">
                          {new Date(p.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApprove(p.id, 'approve', p.activity_points)}
                              className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                            >
                              ✅
                            </button>
                            <button
                              onClick={() => handleApprove(p.id, 'reject')}
                              className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                            >
                              ❌
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && (
          <div className="space-y-6">
            {/* Search Bar */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">🔍 Search Students</h2>
              <div className="flex gap-4 flex-wrap">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by USN, name, or email..."
                  className="flex-1 min-w-[200px] px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <select
                  value={yearFilter || ''}
                  onChange={(e) => setYearFilter(e.target.value ? parseInt(e.target.value) : null)}
                  className="px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                >
                  <option value="">All Years</option>
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                </select>
                <button
                  onClick={handleSearch}
                  disabled={searchLoading}
                  className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-blue-400"
                >
                  {searchLoading ? '⏳ Searching...' : '🔍 Search'}
                </button>
              </div>
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">
                  Found {searchResults.length} students
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-slate-200 dark:border-slate-600">
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">USN</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Name</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Branch</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Year</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Total Points</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {searchResults.map((s: any) => (
                        <tr key={s.usn} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                          <td className="py-3 px-4 font-mono text-slate-900 dark:text-white">{s.usn}</td>
                          <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{s.name}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{s.department_code}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{s.current_year}</td>
                          <td className="py-3 px-4 font-bold text-green-600 dark:text-green-400">{s.total_points || 0}</td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleViewStudent(s.usn)}
                              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                            >
                              👁 View Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            {/* Branch-wise Stats */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">🏢 Branch-wise Statistics</h2>
              {branchWise.length === 0 ? (
                <p className="text-slate-600 dark:text-slate-400">No data available.</p>
              ) : (
                <div className="grid md:grid-cols-4 gap-4">
                  {branchWise.map((b: any) => (
                    <div key={b.department_code} className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4 border border-slate-200 dark:border-slate-600">
                      <h3 className="font-bold text-slate-900 dark:text-white">{b.department_code}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{b.total_students} students</p>
                      <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{b.total_points || 0} points</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Avg: {b.avg_points?.toFixed(1) || 0} pts</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Activity-wise Stats */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">📊 Activity-wise Statistics</h2>
              {activityWise.length === 0 ? (
                <p className="text-slate-600 dark:text-slate-400">No data available.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-slate-200 dark:border-slate-600">
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Activity</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Category</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Participants</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Total Points</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Total Hours</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activityWise.map((a: any) => (
                        <tr key={a.activity_id} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                          <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{a.activity_name}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{a.category_name}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{a.participant_count}</td>
                          <td className="py-3 px-4 font-bold text-green-600 dark:text-green-400">{a.total_points_awarded}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{a.total_hours}h</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* At-Risk Students */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">⚠️ At-Risk Students (Less than 20 points)</h2>
              {atRiskStudents.length === 0 ? (
                <p className="text-slate-600 dark:text-slate-400">All students are on track! 🎉</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-slate-200 dark:border-slate-600">
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">USN</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Name</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Branch</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Year</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Current Points</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">Points Needed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {atRiskStudents.slice(0, 20).map((s: any) => (
                        <tr key={s.usn} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                          <td className="py-3 px-4 font-mono text-slate-900 dark:text-white">{s.usn}</td>
                          <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{s.name}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{s.department_code}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{s.current_year}</td>
                          <td className="py-3 px-4 font-bold text-red-600 dark:text-red-400">{s.total_points || 0}</td>
                          <td className="py-3 px-4 text-orange-600 dark:text-orange-400">{100 - (s.total_points || 0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Student Details Modal */}
        {selectedStudent && studentDetails && (
          <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-2xl w-full shadow-2xl border border-slate-100 dark:border-slate-700 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    👤 {studentDetails.student?.name}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 font-mono">{studentDetails.student?.usn}</p>
                </div>
                <button
                  onClick={() => { setSelectedStudent(null); setStudentDetails(null); }}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Branch</p>
                  <p className="font-bold text-slate-900 dark:text-white">{studentDetails.student?.department_code}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Year</p>
                  <p className="font-bold text-slate-900 dark:text-white">{studentDetails.student?.current_year}</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Total Points</p>
                  <p className="font-bold text-2xl text-green-600 dark:text-green-400">{studentDetails.summary?.total_points || 0}</p>
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Total Hours</p>
                  <p className="font-bold text-2xl text-blue-600 dark:text-blue-400">{studentDetails.summary?.total_hours || 0}h</p>
                </div>
              </div>

              {/* Category Breakdown */}
              {studentDetails.category_breakdown && studentDetails.category_breakdown.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-3">Category Breakdown</h4>
                  <div className="space-y-2">
                    {studentDetails.category_breakdown.map((cat: any) => (
                      <div key={cat.category_name} className="flex justify-between items-center bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
                        <span className="text-slate-700 dark:text-slate-300">{cat.category_name}</span>
                        <span className="font-bold text-green-600 dark:text-green-400">{cat.points} pts</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Participations */}
              {studentDetails.participations && studentDetails.participations.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-3">Activity History</h4>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {studentDetails.participations.map((p: any) => (
                      <div key={p.id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{p.activity_name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(p.created_at).toLocaleDateString()} • {p.hours_spent}h</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-600 dark:text-green-400">{p.points_earned || 0} pts</p>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            p.approval_status === 'dean_approved' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' :
                            p.approval_status === 'rejected' ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300' :
                            'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                          }`}>
                            {p.approval_status?.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Assign Points Modal */}
        {showAssignModal && (
          <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-md w-full shadow-2xl border border-slate-100 dark:border-slate-700">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">➕ Assign Activity Points</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Student USN *</label>
                  <input
                    type="text"
                    value={assignUsn}
                    onChange={(e) => setAssignUsn(e.target.value.toUpperCase())}
                    placeholder="e.g., 1RV23CS001"
                    className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Activity *</label>
                  <select
                    value={assignActivityId || ''}
                    onChange={(e) => setAssignActivityId(parseInt(e.target.value))}
                    className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  >
                    <option value="">Select Activity</option>
                    {activities.map((a: any) => (
                      <option key={a.id} value={a.id}>{a.name} ({a.points} pts)</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Points *</label>
                    <input
                      type="number"
                      value={assignPoints}
                      onChange={(e) => setAssignPoints(parseInt(e.target.value) || 0)}
                      min="0"
                      max="20"
                      className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Hours</label>
                    <input
                      type="number"
                      value={assignHours}
                      onChange={(e) => setAssignHours(parseInt(e.target.value) || 0)}
                      min="0"
                      className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Description</label>
                  <textarea
                    value={assignDescription}
                    onChange={(e) => setAssignDescription(e.target.value)}
                    rows={2}
                    className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Remarks</label>
                  <input
                    type="text"
                    value={assignRemarks}
                    onChange={(e) => setAssignRemarks(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleAssignPoints}
                  disabled={assignLoading}
                  className="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold rounded-lg"
                >
                  {assignLoading ? '⏳ Assigning...' : '✅ Assign Points'}
                </button>
                <button
                  onClick={() => { setShowAssignModal(false); resetAssignForm(); }}
                  className="px-4 py-3 bg-slate-400 hover:bg-slate-500 text-white font-semibold rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

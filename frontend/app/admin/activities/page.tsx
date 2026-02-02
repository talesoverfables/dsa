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
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center">
          <Spinner />
        </div>
      </AuthGuard>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Page Header */}
      <div className="border-b border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                <span className="p-2 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </span>
                Activity Points Management
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Manage AICTE activity points for all students
              </p>
            </div>
            
            <button
              onClick={() => setShowAssignModal(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl transition-all"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Assign Points
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Alert */}
        {error && (
          <div className="mb-6 animate-fade-in-up">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30">
              <div className="p-1 rounded-lg bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 animate-fade-in-up">
          {[
            { key: 'overview', label: 'Overview', icon: (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            ) },
            { key: 'approvals', label: `Pending (${pendingApprovals.length})`, icon: (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            ) },
            { key: 'students', label: 'Students', icon: (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) },
            { key: 'analytics', label: 'Analytics', icon: (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            ) },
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
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all whitespace-nowrap ${
                activeTab === tab.key
                  ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25'
                  : 'bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && overview && (
          <div className="space-y-8 animate-fade-in-up">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Students', value: overview.total_students || 0, icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                ), color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10', border: 'border-blue-100 dark:border-blue-500/20' },
                { label: 'Students with Points', value: overview.students_with_points || 0, icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ), color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10', border: 'border-emerald-100 dark:border-emerald-500/20' },
                { label: 'Total Points Awarded', value: overview.total_points_awarded || 0, icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                ), color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-500/10', border: 'border-violet-100 dark:border-violet-500/20' },
                { label: 'Approved Activities', value: overview.total_approved_participations || 0, icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                  </svg>
                ), color: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-50 dark:bg-teal-500/10', border: 'border-teal-100 dark:border-teal-500/20' },
              ].map((stat, idx) => (
                <div 
                  key={stat.label}
                  className={`relative overflow-hidden rounded-2xl border ${stat.border} ${stat.bg} p-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{stat.label}</p>
                      <p className={`mt-2 text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                    </div>
                    <div className={`p-2 rounded-xl ${stat.bg} ${stat.color}`}>
                      {stat.icon}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Category Breakdown */}
            <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-5">AICTE Activity Categories</h2>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {categories.map((cat: any, idx: number) => (
                  <div
                    key={cat.id}
                    className="group relative overflow-hidden rounded-xl bg-slate-50 dark:bg-slate-700/30 p-4 border border-slate-200/50 dark:border-slate-600/30 hover:shadow-md hover:-translate-y-0.5 transition-all"
                  >
                    <div className="text-3xl mb-3">{categoryIcons[cat.name] || '📌'}</div>
                    <h3 className="font-medium text-slate-900 dark:text-white text-sm mb-1 leading-tight">{cat.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Max: {cat.max_points} pts • Min: {cat.min_hours}h</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Year-wise Summary */}
            <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-5">Year-wise Summary</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {yearWise.map((y: any) => (
                  <div
                    key={y.year}
                    className="rounded-xl bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-500/10 dark:to-purple-500/10 p-5 border border-violet-200/50 dark:border-violet-500/20"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-violet-500 text-white flex items-center justify-center font-bold">
                        {y.year}
                      </div>
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Year</span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{y.total_students} students</p>
                    <p className="text-2xl font-bold text-violet-600 dark:text-violet-400 mt-1">{y.total_points || 0} pts</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Avg: {y.avg_points?.toFixed(1) || 0} pts/student</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Top 10 Leaderboard */}
            <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 overflow-hidden">
              <div className="p-6 border-b border-slate-200 dark:border-slate-700/50">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                  Top 10 Students
                </h2>
              </div>
              {leaderboard.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-slate-600 dark:text-slate-400">No data yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50">
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Rank</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">USN</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Name</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Branch</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Year</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Points</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                      {leaderboard.map((s: any, idx: number) => (
                        <tr key={s.usn} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="py-4 px-6">
                            {idx === 0 ? (
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold">🥇</span>
                            ) : idx === 1 ? (
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-600 text-slate-600 dark:text-slate-300 font-bold">🥈</span>
                            ) : idx === 2 ? (
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 font-bold">🥉</span>
                            ) : (
                              <span className="text-slate-500 dark:text-slate-400 font-medium">#{idx + 1}</span>
                            )}
                          </td>
                          <td className="py-4 px-6 font-mono text-sm text-slate-600 dark:text-slate-400">{s.usn}</td>
                          <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">{s.name}</td>
                          <td className="py-4 px-6 text-slate-600 dark:text-slate-400">{s.department_code}</td>
                          <td className="py-4 px-6 text-slate-600 dark:text-slate-400">{s.current_year}</td>
                          <td className="py-4 px-6">
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">{s.total_points}</span>
                          </td>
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
          <div className="animate-fade-in-up">
            <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 overflow-hidden">
              <div className="p-6 border-b border-slate-200 dark:border-slate-700/50">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Pending Approvals
                    <span className="ml-2 px-2.5 py-1 text-xs font-medium rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400">
                      {pendingApprovals.length}
                    </span>
                  </h2>
                  {pendingApprovals.length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={selectAllApprovals}
                        className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300 text-sm font-medium rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                      >
                        {selectedApprovals.length === pendingApprovals.length ? (
                          <>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Deselect All
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                            </svg>
                            Select All
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleBatchApprove('approve')}
                        disabled={batchLoading || selectedApprovals.length === 0}
                        className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {batchLoading ? <Spinner variant="light" /> : (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                        Approve ({selectedApprovals.length})
                      </button>
                      <button
                        onClick={() => handleBatchApprove('reject')}
                        disabled={batchLoading || selectedApprovals.length === 0}
                        className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {batchLoading ? <Spinner variant="light" /> : (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        )}
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {pendingApprovals.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                  <div className="p-4 rounded-full bg-emerald-50 dark:bg-emerald-500/10 mb-4">
                    <svg className="w-10 h-10 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-lg font-medium text-slate-900 dark:text-white">All caught up!</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">No pending approvals at the moment</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50">
                        <th className="text-left py-4 px-6">
                          <input
                            type="checkbox"
                            checked={selectedApprovals.length === pendingApprovals.length && pendingApprovals.length > 0}
                            onChange={selectAllApprovals}
                            className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-violet-600 focus:ring-violet-500"
                          />
                        </th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">USN</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Student</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Activity</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Hours</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Points</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Date</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                      {pendingApprovals.map((p: any) => (
                        <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="py-4 px-6">
                            <input
                              type="checkbox"
                              checked={selectedApprovals.includes(p.id)}
                              onChange={() => toggleApprovalSelection(p.id)}
                              className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-violet-600 focus:ring-violet-500"
                            />
                          </td>
                          <td className="py-4 px-6 font-mono text-sm text-slate-600 dark:text-slate-400">{p.usn}</td>
                          <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">{p.student_name}</td>
                          <td className="py-4 px-6 text-slate-600 dark:text-slate-400 text-sm">{p.activity_name}</td>
                          <td className="py-4 px-6 text-slate-600 dark:text-slate-400">{p.hours_spent}h</td>
                          <td className="py-4 px-6 font-bold text-violet-600 dark:text-violet-400">{p.points_earned || '-'}</td>
                          <td className="py-4 px-6">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                              p.approval_status === 'pending' 
                                ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30' 
                                : p.approval_status === 'mentor_approved' 
                                ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30' 
                                : 'bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-500/30'
                            }`}>
                              {p.approval_status?.replace('_', ' ').charAt(0).toUpperCase() + p.approval_status?.replace('_', ' ').slice(1)}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-slate-500 dark:text-slate-400 text-sm">
                            {new Date(p.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleApprove(p.id, 'approve', p.activity_points)}
                                className="p-2 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-lg hover:bg-emerald-200 dark:hover:bg-emerald-500/30 transition-colors"
                                title="Approve"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleApprove(p.id, 'reject')}
                                className="p-2 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-500/30 transition-colors"
                                title="Reject"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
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
          </div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && (
          <div className="space-y-6 animate-fade-in-up">
            {/* Search Bar */}
            <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-500/20">
                  <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Search Students</h2>
              </div>
              <div className="flex gap-4 flex-wrap">
                <div className="relative flex-1 min-w-[200px]">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by USN, name, or email..."
                    className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-colors"
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  />
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <select
                  value={yearFilter || ''}
                  onChange={(e) => setYearFilter(e.target.value ? parseInt(e.target.value) : null)}
                  className="px-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-colors cursor-pointer"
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
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50"
                >
                  {searchLoading ? (
                    <Spinner variant="light" />
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  )}
                  Search
                </button>
              </div>
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 overflow-hidden">
                <div className="p-6 border-b border-slate-200 dark:border-slate-700/50">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Found {searchResults.length} students
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50">
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">USN</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Name</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Branch</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Year</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Points</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                      {searchResults.map((s: any) => (
                        <tr key={s.usn} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="py-4 px-6 font-mono text-sm text-slate-600 dark:text-slate-400">{s.usn}</td>
                          <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">{s.name}</td>
                          <td className="py-4 px-6">
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300">
                              {s.department_code}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-slate-600 dark:text-slate-400">Year {s.current_year}</td>
                          <td className="py-4 px-6">
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401z" clipRule="evenodd" />
                              </svg>
                              {s.total_points || 0}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <button
                              onClick={() => handleViewStudent(s.usn)}
                              className="flex items-center gap-1.5 px-4 py-2 bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 text-sm font-medium rounded-lg hover:bg-violet-200 dark:hover:bg-violet-500/30 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              View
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
          <div className="space-y-8 animate-fade-in-up">
            {/* Branch-wise Stats */}
            <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-500/20">
                  <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Branch-wise Statistics</h2>
              </div>
              {branchWise.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 text-center py-8">No data available</p>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {branchWise.map((b: any, idx: number) => {
                    const colors = [
                      'from-blue-500 to-indigo-600',
                      'from-emerald-500 to-teal-600',
                      'from-violet-500 to-purple-600',
                      'from-amber-500 to-orange-600',
                      'from-rose-500 to-pink-600',
                      'from-cyan-500 to-sky-600',
                    ];
                    return (
                      <div key={b.department_code} className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700/50 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800 dark:to-slate-800/80 p-5 hover:shadow-lg transition-shadow group">
                        <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${colors[idx % colors.length]}`} />
                        <h3 className="font-bold text-slate-900 dark:text-white text-lg">{b.department_code}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{b.total_students} students</p>
                        <div className="flex items-baseline gap-2 mt-3">
                          <span className="text-2xl font-bold text-slate-900 dark:text-white">{b.total_points || 0}</span>
                          <span className="text-sm text-slate-500 dark:text-slate-400">points</span>
                        </div>
                        <div className="flex items-center gap-1 mt-2 text-xs text-slate-500 dark:text-slate-400">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                          </svg>
                          Avg: {b.avg_points?.toFixed(1) || 0} pts/student
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Activity-wise Stats */}
            <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 overflow-hidden">
              <div className="p-6 border-b border-slate-200 dark:border-slate-700/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-violet-100 dark:bg-violet-500/20">
                    <svg className="w-5 h-5 text-violet-600 dark:text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Activity-wise Statistics</h2>
                </div>
              </div>
              {activityWise.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 text-center py-12">No data available</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50">
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Activity</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Category</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Participants</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Points</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Hours</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                      {activityWise.map((a: any) => (
                        <tr key={a.activity_id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">{a.activity_name}</td>
                          <td className="py-4 px-6">
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-500/30">
                              {a.category_name}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                              </svg>
                              {a.participant_count}
                            </span>
                          </td>
                          <td className="py-4 px-6 font-bold text-emerald-600 dark:text-emerald-400">{a.total_points_awarded}</td>
                          <td className="py-4 px-6 text-slate-600 dark:text-slate-400">{a.total_hours}h</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* At-Risk Students */}
            <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 overflow-hidden">
              <div className="p-6 border-b border-slate-200 dark:border-slate-700/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-100 dark:bg-red-500/20">
                    <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">At-Risk Students</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Students with less than 20 points</p>
                  </div>
                  {atRiskStudents.length > 0 && (
                    <span className="ml-auto px-3 py-1 text-sm font-medium rounded-full bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400">
                      {atRiskStudents.length} students
                    </span>
                  )}
                </div>
              </div>
              {atRiskStudents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                  <div className="p-4 rounded-full bg-emerald-50 dark:bg-emerald-500/10 mb-4">
                    <svg className="w-10 h-10 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-lg font-medium text-slate-900 dark:text-white">All students are on track!</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Everyone has accumulated sufficient points</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50">
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">USN</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Name</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Branch</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Year</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Current Points</th>
                        <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Points Needed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                      {atRiskStudents.slice(0, 20).map((s: any) => (
                        <tr key={s.usn} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <td className="py-4 px-6 font-mono text-sm text-slate-600 dark:text-slate-400">{s.usn}</td>
                          <td className="py-4 px-6 font-medium text-slate-900 dark:text-white">{s.name}</td>
                          <td className="py-4 px-6">
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300">
                              {s.department_code}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-slate-600 dark:text-slate-400">Year {s.current_year}</td>
                          <td className="py-4 px-6">
                            <span className="inline-flex items-center gap-1 font-bold text-red-600 dark:text-red-400">
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                              </svg>
                              {s.total_points || 0}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                              </svg>
                              +{100 - (s.total_points || 0)}
                            </span>
                          </td>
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
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200/80 dark:border-slate-700/50 max-h-[90vh] overflow-hidden animate-scale-in">
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-200 dark:border-slate-700/50 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-500/10 dark:to-purple-500/10">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                      {studentDetails.student?.name?.charAt(0)?.toUpperCase() || 'S'}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        {studentDetails.student?.name}
                      </h3>
                      <p className="text-slate-500 dark:text-slate-400 font-mono text-sm">{studentDetails.student?.usn}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => { setSelectedStudent(null); setStudentDetails(null); }}
                    className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 border border-slate-200/80 dark:border-slate-600/50">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">Branch</p>
                    <p className="font-bold text-lg text-slate-900 dark:text-white mt-1">{studentDetails.student?.department_code}</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 border border-slate-200/80 dark:border-slate-600/50">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">Year</p>
                    <p className="font-bold text-lg text-slate-900 dark:text-white mt-1">{studentDetails.student?.current_year}</p>
                  </div>
                  <div className="bg-emerald-50 dark:bg-emerald-500/10 rounded-xl p-4 border border-emerald-200/80 dark:border-emerald-500/20">
                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">Total Points</p>
                    <p className="font-bold text-2xl text-emerald-600 dark:text-emerald-400 mt-1">{studentDetails.summary?.total_points || 0}</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-500/10 rounded-xl p-4 border border-blue-200/80 dark:border-blue-500/20">
                    <p className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wide">Total Hours</p>
                    <p className="font-bold text-2xl text-blue-600 dark:text-blue-400 mt-1">{studentDetails.summary?.total_hours || 0}h</p>
                  </div>
                </div>

                {/* Category Breakdown */}
                {studentDetails.category_breakdown && studentDetails.category_breakdown.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                      <svg className="w-4 h-4 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                      Category Breakdown
                    </h4>
                    <div className="space-y-2">
                      {studentDetails.category_breakdown.map((cat: any) => (
                        <div key={cat.category_name} className="flex justify-between items-center bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 border border-slate-200/80 dark:border-slate-600/50 hover:border-violet-300 dark:hover:border-violet-500/40 transition-colors">
                          <span className="font-medium text-slate-700 dark:text-slate-300">{cat.category_name}</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1 rounded-lg">{cat.points} pts</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Participations */}
                {studentDetails.participations && studentDetails.participations.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                      <svg className="w-4 h-4 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Activity History
                    </h4>
                    <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2">
                      {studentDetails.participations.map((p: any) => (
                        <div key={p.id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 border border-slate-200/80 dark:border-slate-600/50">
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">{p.activity_name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-2">
                              <span>{new Date(p.created_at).toLocaleDateString()}</span>
                              <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                              <span>{p.hours_spent}h</span>
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-emerald-600 dark:text-emerald-400">{p.points_earned || 0} pts</p>
                            <span className={`inline-block mt-1 text-xs px-2.5 py-1 rounded-full font-medium ${
                              p.approval_status === 'dean_approved' 
                                ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30' 
                                : p.approval_status === 'rejected' 
                                ? 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/30' 
                                : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30'
                            }`}>
                              {p.approval_status?.replace('_', ' ').charAt(0).toUpperCase() + p.approval_status?.replace('_', ' ').slice(1)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Assign Points Modal */}
        {showAssignModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full shadow-2xl border border-slate-200/80 dark:border-slate-700/50 overflow-hidden animate-scale-in">
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-200 dark:border-slate-700/50 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-500/10 dark:to-teal-500/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-500/20">
                    <svg className="w-6 h-6 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Assign Activity Points</h3>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Student USN *</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={assignUsn}
                      onChange={(e) => setAssignUsn(e.target.value.toUpperCase())}
                      placeholder="e.g., 1RV23CS001"
                      className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-colors font-mono"
                    />
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Activity *</label>
                  <select
                    value={assignActivityId || ''}
                    onChange={(e) => setAssignActivityId(parseInt(e.target.value))}
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-colors cursor-pointer"
                  >
                    <option value="">Select Activity</option>
                    {activities.map((a: any) => (
                      <option key={a.id} value={a.id}>{a.name} ({a.points} pts)</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Points *</label>
                    <input
                      type="number"
                      value={assignPoints}
                      onChange={(e) => setAssignPoints(parseInt(e.target.value) || 0)}
                      min="0"
                      max="20"
                      className="w-full px-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Hours</label>
                    <input
                      type="number"
                      value={assignHours}
                      onChange={(e) => setAssignHours(parseInt(e.target.value) || 0)}
                      min="0"
                      className="w-full px-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Description</label>
                  <textarea
                    value={assignDescription}
                    onChange={(e) => setAssignDescription(e.target.value)}
                    rows={2}
                    placeholder="Optional description of the activity..."
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-colors resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Remarks</label>
                  <input
                    type="text"
                    value={assignRemarks}
                    onChange={(e) => setAssignRemarks(e.target.value)}
                    placeholder="Any additional remarks..."
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <div className="p-6 border-t border-slate-200 dark:border-slate-700/50 bg-slate-50 dark:bg-slate-800/50 flex gap-3">
                <button
                  onClick={handleAssignPoints}
                  disabled={assignLoading}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {assignLoading ? (
                    <Spinner variant="light" />
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  Assign Points
                </button>
                <button
                  onClick={() => { setShowAssignModal(false); resetAssignForm(); }}
                  className="px-6 py-3 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-medium rounded-xl transition-colors"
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

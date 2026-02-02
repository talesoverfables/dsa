'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-store'
import { AuthGuard } from '@/components/AuthGuard'
import {
  getActivityCategories,
  getActivitiesList,
  submitActivityParticipation,
  batchSubmitActivities,
  getMyParticipations,
  getMyActivitySummary,
} from '@/lib/api'
import { useTheme } from '@/lib/theme-provider'
import { ToastProvider, useToast } from '@/components/Toast'
import { Spinner } from '@/components/Spinner'

export default function StudentActivities() {
  return (
    <AuthGuard requiredRole="student">
      <ToastProvider>
        <StudentActivitiesInner />
      </ToastProvider>
    </AuthGuard>
  )
}

function StudentActivitiesInner() {
  const { user, token } = useAuth()
  const { theme } = useTheme()
  const { show } = useToast()

  // Tab state
  const [activeTab, setActiveTab] = useState<'summary' | 'submit' | 'history'>('summary')

  // Data states
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [participations, setParticipations] = useState<any[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [error, setError] = useState('')

  // Submit form state
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [selectedActivity, setSelectedActivity] = useState<number | null>(null)
  const [hoursSpent, setHoursSpent] = useState<number>(2)
  const [description, setDescription] = useState('')
  const [proofUrl, setProofUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Batch submit state
  const [batchMode, setBatchMode] = useState(false)
  const [selectedActivities, setSelectedActivities] = useState<number[]>([])
  const [batchHours, setBatchHours] = useState<number>(2)
  const [batchDescription, setBatchDescription] = useState('')

  // Filter state
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    if (token) {
      fetchInitialData()
    }
  }, [token])

  const fetchInitialData = async () => {
    setLoading(true)
    try {
      const [categoriesRes, activitiesRes, participationsRes, summaryRes] = await Promise.all([
        getActivityCategories(),
        getActivitiesList(),
        getMyParticipations(),
        getMyActivitySummary()
      ])

      setCategories(categoriesRes.data.categories || [])
      setActivities(activitiesRes.data.activities || [])
      setParticipations(participationsRes.data.participations || [])
      setSummary(summaryRes.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitActivity = async () => {
    if (!selectedActivity || hoursSpent <= 0) {
      show('Please select an activity and enter hours', 'info')
      return
    }

    setSubmitting(true)
    try {
      await submitActivityParticipation(
        selectedActivity,
        hoursSpent,
        description || undefined,
        proofUrl || undefined
      )
      show('Activity submitted successfully!', 'success')
      resetForm()
      // Refresh data
      const [participationsRes, summaryRes] = await Promise.all([
        getMyParticipations(),
        getMyActivitySummary()
      ])
      setParticipations(participationsRes.data.participations || [])
      setSummary(summaryRes.data)
      setActiveTab('history')
    } catch (err: any) {
      show(err.response?.data?.detail || 'Failed to submit activity', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleBatchSubmit = async () => {
    if (selectedActivities.length === 0) {
      show('Please select at least one activity', 'info')
      return
    }

    setSubmitting(true)
    try {
      const hoursArray = selectedActivities.map(() => batchHours)
      await batchSubmitActivities(
        selectedActivities,
        hoursArray,
        batchDescription || undefined
      )
      show(`${selectedActivities.length} activities submitted successfully!`, 'success')
      resetBatchForm()
      // Refresh data
      const [participationsRes, summaryRes] = await Promise.all([
        getMyParticipations(),
        getMyActivitySummary()
      ])
      setParticipations(participationsRes.data.participations || [])
      setSummary(summaryRes.data)
      setActiveTab('history')
    } catch (err: any) {
      show(err.response?.data?.detail || 'Failed to submit activities', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setSelectedCategory(null)
    setSelectedActivity(null)
    setHoursSpent(2)
    setDescription('')
    setProofUrl('')
  }

  const resetBatchForm = () => {
    setSelectedActivities([])
    setBatchHours(2)
    setBatchDescription('')
    setBatchMode(false)
  }

  const toggleBatchSelection = (activityId: number) => {
    if (selectedActivities.includes(activityId)) {
      setSelectedActivities(selectedActivities.filter(id => id !== activityId))
    } else {
      setSelectedActivities([...selectedActivities, activityId])
    }
  }

  // Filter activities by selected category
  const filteredActivities = selectedCategory
    ? activities.filter(a => a.category_id === selectedCategory)
    : activities

  // Filter participations by status
  const filteredParticipations = statusFilter === 'all'
    ? participations
    : participations.filter(p => p.approval_status === statusFilter)

  // Category icons
  const categoryIcons: Record<string, string> = {
    'Rural Outreach & Community Services': '🌾',
    'Social Service Activities': '🤝',
    'Sustainability & Environment': '🌱',
    'Technical Skills & Innovation': '⚡',
    'Entrepreneurship Development': '🚀'
  }

  // Calculate progress for each category (max 20 points each)
  const getCategoryProgress = (categoryName: string) => {
    if (!summary?.category_breakdown) return 0
    const cat = summary.category_breakdown.find((c: any) => c.category_name === categoryName)
    return cat ? Math.min(cat.points / 20 * 100, 100) : 0
  }

  const getCategoryPoints = (categoryName: string) => {
    if (!summary?.category_breakdown) return 0
    const cat = summary.category_breakdown.find((c: any) => c.category_name === categoryName)
    return cat ? cat.points : 0
  }

  if (loading) {
    return (
      <AuthGuard requiredRole="student">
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
                <span className="p-2 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </span>
                AICTE Activity Points
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Track your progress and submit new activities
              </p>
            </div>
            
            {/* Progress Badge */}
            {summary && (
              <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/20 border border-emerald-200 dark:border-emerald-500/30">
                <div className="p-1.5 rounded-lg bg-emerald-500 text-white">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Total Points</p>
                  <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{summary?.total_points || 0}/100</p>
                </div>
              </div>
            )}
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
            { key: 'summary', label: 'My Progress', icon: (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            ) },
            { key: 'submit', label: 'Submit Activity', icon: (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            ) },
            { key: 'history', label: `History (${participations.length})`, icon: (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all whitespace-nowrap ${
                activeTab === tab.key
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
                  : 'bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Summary Tab */}
        {activeTab === 'summary' && (
          <div className="space-y-8 animate-fade-in-up">
            {/* Overall Progress Card */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 p-8 text-white shadow-xl shadow-emerald-500/25">
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
              
              <div className="relative flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Your Activity Progress</h2>
                  <p className="text-white/80">Target: 100 points minimum for graduation</p>
                </div>
                <div className="text-center">
                  <div className="text-6xl font-bold tracking-tight">{summary?.total_points || 0}</div>
                  <div className="text-xl text-white/80 mt-1">/ 100 points</div>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="relative mt-8">
                <div className="w-full bg-white/20 rounded-full h-4 backdrop-blur-sm">
                  <div
                    className="bg-white rounded-full h-4 transition-all duration-1000 ease-out relative overflow-hidden"
                    style={{ width: `${Math.min((summary?.total_points || 0) / 100 * 100, 100)}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                  </div>
                </div>
                <div className="flex justify-between mt-2 text-sm text-white/70">
                  <span>0</span>
                  <span>25</span>
                  <span>50</span>
                  <span>75</span>
                  <span>100</span>
                </div>
              </div>
            </div>

            {/* Category Progress Cards */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Category Progress</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {categories.map((cat, idx) => {
                  const progress = getCategoryProgress(cat.name)
                  const points = getCategoryPoints(cat.name)
                  return (
                    <div
                      key={cat.id}
                      className="group relative overflow-hidden bg-white dark:bg-slate-800/80 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-700/50 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg">
                          <span className="text-xl">{categoryIcons[cat.name] || '📌'}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{points}</span>
                          <span className="text-slate-400 dark:text-slate-500">/{cat.max_points}</span>
                        </div>
                      </div>
                      <h3 className="font-semibold text-slate-900 dark:text-white mb-3 text-sm leading-tight">{cat.name}</h3>
                      <div className="w-full bg-slate-100 dark:bg-slate-700/50 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`rounded-full h-2.5 transition-all duration-700 ${
                            progress >= 100 ? 'bg-emerald-500' : progress >= 50 ? 'bg-blue-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                        Min {cat.min_hours}h required • Max {cat.max_points} pts
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Hours', value: `${summary?.total_hours || 0}h`, icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ), color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10' },
                { label: 'Activities Done', value: summary?.activities_count || 0, icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                ), color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-500/10' },
                { label: 'Pending', value: participations.filter(p => !p.approval_status?.includes('approved') && p.approval_status !== 'rejected').length, icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ), color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-500/10' },
                { label: 'Points Needed', value: Math.max(0, 100 - (summary?.total_points || 0)), icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                ), color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-500/10' },
              ].map((stat, idx) => (
                <div 
                  key={stat.label}
                  className={`rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/50 ${stat.bg}`}
                >
                  <div className={`mb-3 ${stat.color}`}>{stat.icon}</div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{stat.label}</p>
                  <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Submit Activity Tab */}
        {activeTab === 'submit' && (
          <div className="space-y-6 animate-fade-in-up">
            {/* Mode Toggle */}
            <div className="flex gap-3">
              <button
                onClick={() => { setBatchMode(false); resetBatchForm(); }}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all ${
                  !batchMode
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
                    : 'bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Single Activity
              </button>
              <button
                onClick={() => { setBatchMode(true); resetForm(); }}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all ${
                  batchMode
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25'
                    : 'bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                Batch Submit
              </button>
            </div>

            {/* Single Activity Form */}
            {!batchMode && (
              <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 p-8">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">Submit Activity</h2>
                
                <div className="space-y-8">
                  {/* Category Selection */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold mr-2">1</span>
                      Select Category
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => { setSelectedCategory(cat.id); setSelectedActivity(null); }}
                          className={`group relative p-4 rounded-xl border transition-all text-left ${
                            selectedCategory === cat.id
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 ring-2 ring-emerald-500/20'
                              : 'border-slate-200 dark:border-slate-600/50 hover:border-emerald-300 dark:hover:border-emerald-600/50 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                          }`}
                        >
                          <div className="text-2xl mb-2">{categoryIcons[cat.name] || '📌'}</div>
                          <div className="text-xs font-medium text-slate-900 dark:text-white leading-tight">{cat.name}</div>
                          {selectedCategory === cat.id && (
                            <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Activity Selection */}
                  {selectedCategory && (
                    <div className="animate-fade-in-up">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-bold mr-2">2</span>
                        Select Activity
                      </label>
                      <div className="grid md:grid-cols-2 gap-3">
                        {filteredActivities.map((activity) => (
                          <button
                            key={activity.id}
                            onClick={() => setSelectedActivity(activity.id)}
                            className={`group relative p-4 rounded-xl border transition-all text-left ${
                              selectedActivity === activity.id
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10 ring-2 ring-blue-500/20'
                                : 'border-slate-200 dark:border-slate-600/50 hover:border-blue-300 dark:hover:border-blue-600/50 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                            }`}
                          >
                            <div className="font-medium text-slate-900 dark:text-white">{activity.name}</div>
                            <div className="flex items-center gap-3 mt-2 text-sm text-slate-500 dark:text-slate-400">
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {activity.points} pts
                              </span>
                              <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {activity.min_duration}-{activity.max_duration}h
                              </span>
                            </div>
                            {selectedActivity === activity.id && (
                              <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Details */}
                  {selectedActivity && (
                    <div className="space-y-6 animate-fade-in-up">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 text-xs font-bold mr-2">3</span>
                          Activity Details
                        </label>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Hours Spent <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            value={hoursSpent}
                            onChange={(e) => setHoursSpent(parseInt(e.target.value) || 0)}
                            min="1"
                            max="200"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600/50 bg-white dark:bg-slate-700/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Proof URL <span className="text-slate-400">(optional)</span>
                          </label>
                          <input
                            type="text"
                            value={proofUrl}
                            onChange={(e) => setProofUrl(e.target.value)}
                            placeholder="Link to certificate or proof"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600/50 bg-white dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          Description <span className="text-slate-400">(optional)</span>
                        </label>
                        <textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          rows={3}
                          placeholder="Describe what you did..."
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600/50 bg-white dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all resize-none"
                        />
                      </div>

                      <button
                        onClick={handleSubmitActivity}
                        disabled={submitting}
                        className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold text-lg rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {submitting ? (
                          <>
                            <Spinner variant="light" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Submit Activity
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Batch Submit Form */}
            {batchMode && (
              <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 p-8">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  Batch Submit Activities
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                  {selectedActivities.length} activities selected
                </p>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                      Select Activities <span className="text-slate-400">(click to select/deselect)</span>
                    </label>
                    <div className="grid md:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto p-1">
                      {activities.map((activity) => {
                        const category = categories.find(c => c.id === activity.category_id)
                        const isSelected = selectedActivities.includes(activity.id)
                        return (
                          <button
                            key={activity.id}
                            onClick={() => toggleBatchSelection(activity.id)}
                            className={`group relative p-4 rounded-xl border transition-all text-left ${
                              isSelected
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10 ring-2 ring-blue-500/20'
                                : 'border-slate-200 dark:border-slate-600/50 hover:border-blue-300 dark:hover:border-blue-600/50 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xl">{categoryIcons[category?.name || ''] || '📌'}</span>
                            </div>
                            <div className="font-medium text-slate-900 dark:text-white text-sm">{activity.name}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                              {activity.points} pts
                            </div>
                            {isSelected && (
                              <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {selectedActivities.length > 0 && (
                    <div className="space-y-6 animate-fade-in-up">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Hours per Activity
                          </label>
                          <input
                            type="number"
                            value={batchHours}
                            onChange={(e) => setBatchHours(parseInt(e.target.value) || 0)}
                            min="1"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600/50 bg-white dark:bg-slate-700/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Description <span className="text-slate-400">(optional)</span>
                          </label>
                          <input
                            type="text"
                            value={batchDescription}
                            onChange={(e) => setBatchDescription(e.target.value)}
                            placeholder="Brief description for all activities"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600/50 bg-white dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all"
                          />
                        </div>
                      </div>

                      <button
                        onClick={handleBatchSubmit}
                        disabled={submitting}
                        className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold text-lg rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {submitting ? (
                          <>
                            <Spinner variant="light" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            Submit {selectedActivities.length} Activities
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="animate-fade-in-up">
            <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 overflow-hidden">
              <div className="p-6 border-b border-slate-200 dark:border-slate-700/50">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Activity History
                  </h2>
                  <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
                    {[
                      { key: 'all', label: 'All', icon: null },
                      { key: 'pending', label: 'Pending', icon: (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      ) },
                      { key: 'dean_approved', label: 'Approved', icon: (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      ) },
                      { key: 'rejected', label: 'Rejected', icon: (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      ) },
                    ].map((status) => (
                      <button
                        key={status.key}
                        onClick={() => setStatusFilter(status.key)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                          statusFilter === status.key
                            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                            : 'bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {status.icon}
                        {status.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {filteredParticipations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                  <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-700/50 mb-4">
                    <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 font-medium">No activities found</p>
                  <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">Start by submitting an activity!</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {filteredParticipations.map((p) => {
                    const activity = activities.find(a => a.id === p.activity_id)
                    const category = categories.find(c => c.id === activity?.category_id)
                    return (
                      <div
                        key={p.id}
                        className="p-5 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600">
                              <span className="text-xl">{categoryIcons[category?.name || ''] || '📌'}</span>
                            </div>
                            <div>
                              <h3 className="font-semibold text-slate-900 dark:text-white">
                                {p.activity_name || activity?.name || 'Unknown Activity'}
                              </h3>
                              <p className="text-sm text-slate-500 dark:text-slate-400">
                                {category?.name || 'Unknown Category'}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                              p.approval_status === 'dean_approved'
                                ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                                : p.approval_status === 'rejected'
                                ? 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/30'
                                : p.approval_status?.includes('approved')
                                ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30'
                                : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30'
                            }`}
                          >
                            {p.approval_status === 'dean_approved' && (
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                            {p.approval_status === 'rejected' && (
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            )}
                            {(p.approval_status === 'pending' || p.approval_status?.includes('approved') && p.approval_status !== 'dean_approved') && (
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            )}
                            {p.approval_status === 'dean_approved' ? 'Approved' :
                             p.approval_status === 'rejected' ? 'Rejected' :
                             p.approval_status === 'mentor_approved' ? 'Mentor Approved' :
                             p.approval_status === 'coordinator_approved' ? 'Coordinator Approved' :
                             'Pending'}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-slate-600 dark:text-slate-400">{p.hours_spent}h</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium text-emerald-600 dark:text-emerald-400">{p.points_earned || 0} pts</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="text-slate-600 dark:text-slate-400">
                              {new Date(p.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {p.description && (
                          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/30 rounded-lg p-3">
                            {p.description}
                          </p>
                        )}

                        {p.remarks && (
                          <div className="mt-3 text-sm bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 rounded-lg p-3 flex items-start gap-2">
                            <svg className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <span className="text-blue-800 dark:text-blue-300">{p.remarks}</span>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

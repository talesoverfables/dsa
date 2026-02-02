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
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 dark:from-green-400 dark:to-blue-400 bg-clip-text text-transparent mb-2">
            🏆 AICTE Activity Points
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Track your activity points progress and submit new activities
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-6">
            ❌ {error}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {[
            { key: 'summary', label: '📊 My Progress' },
            { key: 'submit', label: '➕ Submit Activity' },
            { key: 'history', label: `📋 History (${participations.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-5 py-3 rounded-lg font-semibold transition ${
                activeTab === tab.key
                  ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white shadow-lg'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Summary Tab */}
        {activeTab === 'summary' && (
          <div className="space-y-8">
            {/* Overall Progress Card */}
            <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-xl shadow-lg p-8 text-white">
              <div className="flex flex-col md:flex-row justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Your Activity Points</h2>
                  <p className="opacity-90">Target: 100 points minimum for graduation</p>
                </div>
                <div className="text-center mt-4 md:mt-0">
                  <div className="text-6xl font-bold">{summary?.total_points || 0}</div>
                  <div className="text-xl opacity-90">/ 100 points</div>
                </div>
              </div>
              
              {/* Overall Progress Bar */}
              <div className="mt-6">
                <div className="w-full bg-white/30 rounded-full h-4">
                  <div
                    className="bg-white rounded-full h-4 transition-all duration-500"
                    style={{ width: `${Math.min((summary?.total_points || 0) / 100 * 100, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2 text-sm opacity-90">
                  <span>0</span>
                  <span>50</span>
                  <span>100</span>
                </div>
              </div>
            </div>

            {/* Category Progress Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => {
                const progress = getCategoryProgress(cat.name)
                const points = getCategoryPoints(cat.name)
                return (
                  <div
                    key={cat.id}
                    className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-3xl">{categoryIcons[cat.name] || '📌'}</div>
                      <div className="text-right">
                        <span className="text-2xl font-bold text-green-600 dark:text-green-400">{points}</span>
                        <span className="text-slate-500 dark:text-slate-400">/{cat.max_points}</span>
                      </div>
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white mb-2">{cat.name}</h3>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3">
                      <div
                        className={`rounded-full h-3 transition-all duration-500 ${
                          progress >= 100 ? 'bg-green-500' : progress >= 50 ? 'bg-blue-500' : 'bg-orange-500'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                      Min {cat.min_hours}h required | Max {cat.max_points} pts
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Quick Stats */}
            <div className="grid md:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
                <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">⏰ Total Hours</h3>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{summary?.total_hours || 0}h</p>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
                <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">📝 Activities Done</h3>
                <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{summary?.activities_count || 0}</p>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
                <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">⏳ Pending</h3>
                <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                  {participations.filter(p => !p.approval_status?.includes('approved') && p.approval_status !== 'rejected').length}
                </p>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
                <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">🎯 Points Needed</h3>
                <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                  {Math.max(0, 100 - (summary?.total_points || 0))}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Submit Activity Tab */}
        {activeTab === 'submit' && (
          <div className="space-y-6">
            {/* Mode Toggle */}
            <div className="flex gap-4">
              <button
                onClick={() => { setBatchMode(false); resetBatchForm(); }}
                className={`px-6 py-3 rounded-lg font-semibold transition ${
                  !batchMode
                    ? 'bg-green-600 text-white shadow-lg'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                }`}
              >
                ➕ Single Activity
              </button>
              <button
                onClick={() => { setBatchMode(true); resetForm(); }}
                className={`px-6 py-3 rounded-lg font-semibold transition ${
                  batchMode
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                }`}
              >
                📦 Batch Submit
              </button>
            </div>

            {/* Single Activity Form */}
            {!batchMode && (
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 border border-slate-100 dark:border-slate-700">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Submit Activity</h2>
                
                <div className="space-y-6">
                  {/* Category Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                      1. Select Category
                    </label>
                    <div className="grid md:grid-cols-5 gap-3">
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => { setSelectedCategory(cat.id); setSelectedActivity(null); }}
                          className={`p-4 rounded-lg border transition text-left ${
                            selectedCategory === cat.id
                              ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                              : 'border-slate-200 dark:border-slate-600 hover:border-green-300 dark:hover:border-green-600'
                          }`}
                        >
                          <div className="text-2xl mb-2">{categoryIcons[cat.name] || '📌'}</div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">{cat.name}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Activity Selection */}
                  {selectedCategory && (
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                        2. Select Activity
                      </label>
                      <div className="grid md:grid-cols-2 gap-3">
                        {filteredActivities.map((activity) => (
                          <button
                            key={activity.id}
                            onClick={() => setSelectedActivity(activity.id)}
                            className={`p-4 rounded-lg border transition text-left ${
                              selectedActivity === activity.id
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                : 'border-slate-200 dark:border-slate-600 hover:border-blue-300 dark:hover:border-blue-600'
                            }`}
                          >
                            <div className="font-semibold text-slate-900 dark:text-white">{activity.name}</div>
                            <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                              {activity.points} points • {activity.min_duration}-{activity.max_duration}h
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Details */}
                  {selectedActivity && (
                    <>
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                            Hours Spent *
                          </label>
                          <input
                            type="number"
                            value={hoursSpent}
                            onChange={(e) => setHoursSpent(parseInt(e.target.value) || 0)}
                            min="1"
                            max="200"
                            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                            Proof URL (optional)
                          </label>
                          <input
                            type="text"
                            value={proofUrl}
                            onChange={(e) => setProofUrl(e.target.value)}
                            placeholder="Link to certificate or proof"
                            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                          Description (optional)
                        </label>
                        <textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          rows={3}
                          placeholder="Describe what you did..."
                          className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                        />
                      </div>

                      <button
                        onClick={handleSubmitActivity}
                        disabled={submitting}
                        className="w-full px-6 py-4 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-green-400 disabled:to-green-500 text-white font-bold text-lg rounded-lg shadow-lg transition"
                      >
                        {submitting ? '⏳ Submitting...' : '✅ Submit Activity'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Batch Submit Form */}
            {batchMode && (
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 border border-slate-100 dark:border-slate-700">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
                  Batch Submit Activities ({selectedActivities.length} selected)
                </h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                      Select Activities (click to select/deselect)
                    </label>
                    <div className="grid md:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto">
                      {activities.map((activity) => {
                        const category = categories.find(c => c.id === activity.category_id)
                        return (
                          <button
                            key={activity.id}
                            onClick={() => toggleBatchSelection(activity.id)}
                            className={`p-4 rounded-lg border transition text-left ${
                              selectedActivities.includes(activity.id)
                                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                : 'border-slate-200 dark:border-slate-600 hover:border-green-300 dark:hover:border-green-600'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xl">{categoryIcons[category?.name || ''] || '📌'}</span>
                              {selectedActivities.includes(activity.id) && (
                                <span className="text-green-600">✓</span>
                              )}
                            </div>
                            <div className="font-semibold text-slate-900 dark:text-white text-sm">{activity.name}</div>
                            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                              {activity.points} pts
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {selectedActivities.length > 0 && (
                    <>
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                            Hours per Activity
                          </label>
                          <input
                            type="number"
                            value={batchHours}
                            onChange={(e) => setBatchHours(parseInt(e.target.value) || 0)}
                            min="1"
                            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                            Description (optional)
                          </label>
                          <input
                            type="text"
                            value={batchDescription}
                            onChange={(e) => setBatchDescription(e.target.value)}
                            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <button
                        onClick={handleBatchSubmit}
                        disabled={submitting}
                        className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-500 text-white font-bold text-lg rounded-lg shadow-lg transition"
                      >
                        {submitting ? '⏳ Submitting...' : `📦 Submit ${selectedActivities.length} Activities`}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border border-slate-100 dark:border-slate-700">
            <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                📋 Activity History ({filteredParticipations.length})
              </h2>
              <div className="flex gap-2 flex-wrap">
                {['all', 'pending', 'dean_approved', 'rejected'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-4 py-2 rounded-lg font-semibold transition text-sm ${
                      statusFilter === status
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {status === 'all' ? '📌 All' : 
                     status === 'pending' ? '⏳ Pending' : 
                     status === 'dean_approved' ? '✅ Approved' : '❌ Rejected'}
                  </button>
                ))}
              </div>
            </div>

            {filteredParticipations.length === 0 ? (
              <p className="text-slate-600 dark:text-slate-400 text-center py-12">
                📭 No activities found. Start by submitting an activity!
              </p>
            ) : (
              <div className="space-y-4">
                {filteredParticipations.map((p) => {
                  const activity = activities.find(a => a.id === p.activity_id)
                  const category = categories.find(c => c.id === activity?.category_id)
                  return (
                    <div
                      key={p.id}
                      className="border border-slate-200 dark:border-slate-600 rounded-lg p-5 hover:shadow-md transition bg-slate-50 dark:bg-slate-700/50"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{categoryIcons[category?.name || ''] || '📌'}</span>
                          <div>
                            <h3 className="font-bold text-slate-900 dark:text-white">
                              {p.activity_name || activity?.name || 'Unknown Activity'}
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {category?.name || 'Unknown Category'}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            p.approval_status === 'dean_approved'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                              : p.approval_status === 'rejected'
                              ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                              : p.approval_status?.includes('approved')
                              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
                              : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                          }`}
                        >
                          {p.approval_status === 'dean_approved' ? '✅ APPROVED' :
                           p.approval_status === 'rejected' ? '❌ REJECTED' :
                           p.approval_status === 'mentor_approved' ? '🔄 MENTOR APPROVED' :
                           p.approval_status === 'coordinator_approved' ? '🔄 COORDINATOR APPROVED' :
                           '⏳ PENDING'}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Hours:</span>
                          <span className="ml-2 font-semibold text-slate-900 dark:text-white">{p.hours_spent}h</span>
                        </div>
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Points:</span>
                          <span className="ml-2 font-bold text-green-600 dark:text-green-400">
                            {p.points_earned || 0} pts
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Date:</span>
                          <span className="ml-2 text-slate-900 dark:text-white">
                            {new Date(p.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {p.description && (
                        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-600/50 rounded p-3">
                          {p.description}
                        </p>
                      )}

                      {p.remarks && (
                        <div className="mt-3 text-sm bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded p-3">
                          <span className="font-semibold text-blue-800 dark:text-blue-300">💬 Remarks:</span>
                          <span className="ml-2 text-blue-900 dark:text-blue-200">{p.remarks}</span>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

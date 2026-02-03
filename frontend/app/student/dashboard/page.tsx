// 'use client'

// import { useState, useEffect } from 'react'
// import { useAuth } from '@/lib/auth-store'
// import { AuthGuard } from '@/components/AuthGuard'
// import { getStudentProfile, getStudentGrievances, submitGrievance } from '@/lib/api'
// import { useTheme } from '@/lib/theme-provider'
// import Link from 'next/link'

// export default function StudentDashboard() {
//   const { user, token } = useAuth()
//   const { theme } = useTheme()
//   const [profile, setProfile] = useState<any>(null)
//   const [grievances, setGrievances] = useState<any[]>([])
//   const [loading, setLoading] = useState(true)
//   const [showForm, setShowForm] = useState(false)
//   const [formData, setFormData] = useState({ title: '', description: '', category: '' })
//   const [submitting, setSubmitting] = useState(false)
//   const [error, setError] = useState('')

//   useEffect(() => {
//     fetchData()
//   }, [token])

//   const fetchData = async () => {
//     if (!token) return

//     try {
//       const [profileRes, grievancesRes] = await Promise.all([
//         getStudentProfile(),
//         getStudentGrievances(),
//       ])

//       setProfile(profileRes.data)
//       setGrievances(grievancesRes.data.grievances || [])
//     } catch (err: any) {
//       setError(err.response?.data?.detail || 'Failed to load data')
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleSubmitGrievance = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setSubmitting(true)
//     setError('')

//     try {
//       await submitGrievance(formData.title, formData.description, formData.category)
//       setFormData({ title: '', description: '', category: '' })
//       setShowForm(false)
//       await fetchData()
//     } catch (err: any) {
//       setError(err.response?.data?.detail || 'Failed to submit grievance')
//     } finally {
//       setSubmitting(false)
//     }
//   }

//   return (
//     <AuthGuard requiredRole="student">
//       <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
//         <div className="max-w-7xl mx-auto px-4 py-8">
//           {/* Header */}
//           <div className="mb-8">
//             <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
//               Student Dashboard
//             </h1>
//             {profile && (
//               <div className="text-slate-600 dark:text-slate-300 space-y-1">
//                 <p>
//                   <span className="font-semibold">📧 Name:</span> {profile.name}
//                 </p>
//                 <p>
//                   <span className="font-semibold">📧 Email:</span> {profile.email}
//                 </p>
//                 <p>
//                   <span className="font-semibold">🎓 USN:</span> {profile.usn}
//                 </p>
//                 <p>
//                   <span className="font-semibold">🏢 Department:</span> {profile.department || 'N/A'}
//                 </p>
//               </div>
//             )}
//           </div>

//           {error && (
//             <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-6 flex items-start gap-2">
//               <span className="text-xl">❌</span>
//               <span>{error}</span>
//             </div>
//           )}

//           <div className="grid md:grid-cols-2 gap-8">
//             {/* Submit Grievance Form */}
//             <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-8 border border-slate-100 dark:border-slate-700">
//               <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
//                 {showForm ? '✏️ Submit New Grievance' : '📝 Submit a Grievance'}
//               </h2>

//               {!showForm ? (
//                 <button
//                   onClick={() => setShowForm(true)}
//                   className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 transform hover:scale-105 shadow-lg"
//                 >
//                   + New Grievance
//                 </button>
//               ) : (
//                 <form onSubmit={handleSubmitGrievance} className="space-y-5">
//                   <div>
//                     <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
//                       Title
//                     </label>
//                     <input
//                       type="text"
//                       value={formData.title}
//                       onChange={(e) => setFormData({ ...formData, title: e.target.value })}
//                       placeholder="e.g., WiFi not working in hostel"
//                       className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition"
//                       required
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
//                       Description
//                     </label>
//                     <textarea
//                       value={formData.description}
//                       onChange={(e) => setFormData({ ...formData, description: e.target.value })}
//                       placeholder="Describe your issue in detail..."
//                       rows={4}
//                       className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition"
//                       required
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
//                       Category
//                     </label>
//                     <select
//                       value={formData.category}
//                       onChange={(e) => setFormData({ ...formData, category: e.target.value })}
//                       className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition"
//                     >
//                       <option value="">Select Category</option>
//                       <option value="WiFi Issue">📡 WiFi Issue</option>
//                       <option value="Fee Issue">💰 Fee Issue</option>
//                       <option value="Hostel Issue">🏠 Hostel Issue</option>
//                       <option value="Food Issue">🍽️ Food Issue</option>
//                       <option value="Other">📌 Other</option>
//                     </select>
//                   </div>

//                   <div className="flex gap-2">
//                     <button
//                       type="submit"
//                       disabled={submitting}
//                       className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-slate-400 disabled:to-slate-400 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 transform hover:scale-105 disabled:hover:scale-100"
//                     >
//                       {submitting ? '⏳ Submitting...' : '✅ Submit'}
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() => setShowForm(false)}
//                       className="flex-1 bg-slate-400 hover:bg-slate-500 dark:bg-slate-600 dark:hover:bg-slate-500 text-white font-semibold py-3 px-4 rounded-lg transition duration-200"
//                     >
//                       ❌ Cancel
//                     </button>
//                   </div>
//                 </form>
//               )}
//             </div>

//             {/* Grievances List */}
//             <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-8 border border-slate-100 dark:border-slate-700">
//               <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
//                 📋 Your Grievances ({grievances.length})
//               </h2>

//               {loading ? (
//                 <div className="flex items-center justify-center py-8">
//                   <div className="inline-block w-6 h-6 border-3 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin"></div>
//                 </div>
//               ) : grievances.length === 0 ? (
//                 <p className="text-slate-600 dark:text-slate-300 text-center py-8">
//                   📭 No grievances submitted yet.
//                 </p>
//               ) : (
//                 <div className="space-y-3">
//                   {grievances.map((grievance) => (
//                     <div
//                       key={grievance.id}
//                       className="border border-slate-200 dark:border-slate-600 rounded-lg p-4 hover:shadow-md dark:hover:shadow-slate-900/50 transition bg-slate-50 dark:bg-slate-700/50"
//                     >
//                       <div className="flex justify-between items-start mb-2">
//                         <h3 className="font-semibold text-slate-900 dark:text-white">
//                           {grievance.title}
//                         </h3>
//                         <span
//                           className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ml-2 ${
//                             grievance.status === 'resolved'
//                               ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
//                               : grievance.status === 'assigned'
//                               ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
//                               : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
//                           }`}
//                         >
//                           {grievance.status?.toUpperCase()}
//                         </span>
//                       </div>
//                       <p className="text-slate-600 dark:text-slate-300 text-sm mb-2">
//                         {grievance.description}
//                       </p>
//                       <p className="text-xs text-slate-500 dark:text-slate-400">
//                         📅 {new Date(grievance.created_at).toLocaleDateString()}
//                       </p>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </AuthGuard>
//   )
// }


'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-store'
import { AuthGuard } from '@/components/AuthGuard'
import { getStudentProfile, getStudentGrievances, getStudentClubMemberships, submitGrievance } from '@/lib/api'
import { useTheme } from '@/lib/theme-provider'
import Link from 'next/link'

/**
 * Student Dashboard - Premium Design
 * 
 * Design principles:
 * - Clean, organized layout with clear information hierarchy
 * - Profile card with key student information
 * - Intuitive grievance submission flow with form validation
 * - Status badges with semantic colors
 * - Smooth animations and transitions
 */
export default function StudentDashboard() {
  const { user, token } = useAuth()
  const { theme } = useTheme()
  const [profile, setProfile] = useState<any>(null)
  const [grievances, setGrievances] = useState<any[]>([])
  const [clubMemberships, setClubMemberships] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ title: '', description: '', category: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchData()
  }, [token])

  const fetchData = async () => {
    if (!token) return

    try {
      console.log('Fetching student data...', { token: token ? 'present' : 'missing', user })
      
      const [profileRes, grievancesRes, clubMembershipsRes] = await Promise.all([
        getStudentProfile(),
        getStudentGrievances(),
        getStudentClubMemberships(),
      ])

      console.log('Profile response:', profileRes.data)
      console.log('Grievances response:', grievancesRes.data)
      console.log('Club memberships response:', clubMembershipsRes.data)

      setProfile(profileRes.data)
      setGrievances(grievancesRes.data.grievances || [])
      setClubMemberships(clubMembershipsRes.data.memberships || [])
    } catch (err: any) {
      console.error('Error fetching student data:', err)
      console.error('Error response:', err.response?.data)
      setError(err.response?.data?.detail || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitGrievance = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      await submitGrievance(formData.title, formData.description, formData.category)
      setFormData({ title: '', description: '', category: '' })
      setShowForm(false)
      await fetchData()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit grievance')
    } finally {
      setSubmitting(false)
    }
  }

  // Status badge configuration
  const getStatusConfig = (status: string) => {
    const configs: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
      resolved: {
        bg: 'bg-emerald-50 dark:bg-emerald-900/30',
        text: 'text-emerald-700 dark:text-emerald-300',
        icon: <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
      },
      assigned: {
        bg: 'bg-blue-50 dark:bg-blue-900/30',
        text: 'text-blue-700 dark:text-blue-300',
        icon: <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>
      },
      submitted: {
        bg: 'bg-amber-50 dark:bg-amber-900/30',
        text: 'text-amber-700 dark:text-amber-300',
        icon: <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" /></svg>
      },
      rejected: {
        bg: 'bg-red-50 dark:bg-red-900/30',
        text: 'text-red-700 dark:text-red-300',
        icon: <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
      }
    }
    return configs[status] || configs.submitted
  }

  // Category configuration
  const categories = [
    { value: 'WiFi Issue', label: 'WiFi Issue', icon: '📡' },
    { value: 'Fee Issue', label: 'Fee Issue', icon: '💰' },
    { value: 'Hostel Issue', label: 'Hostel Issue', icon: '🏠' },
    { value: 'Food Issue', label: 'Food Issue', icon: '🍽️' },
    { value: 'Other', label: 'Other', icon: '📌' },
  ]

  return (
    <AuthGuard requiredRole="student">
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page Header */}
          <div className="mb-8 animate-fade-in-up">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              Student Dashboard
            </h1>
            <p className="text-slate-500 dark:text-slate-400">
              Manage your grievances and track their resolution status.
            </p>
          </div>

          {/* Profile Card */}
          {profile && (
            <div className="mb-8 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm animate-fade-in-up" style={{ animationDelay: '50ms' }}>
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                  <span className="text-xl font-bold text-white">
                    {profile.name?.charAt(0)?.toUpperCase() || 'S'}
                  </span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white truncate">
                    {profile.name || 'Student'}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                    {profile.email}
                  </p>
                </div>

                {/* Quick info badges */}
                <div className="hidden sm:flex items-center gap-3">
                  <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <p className="text-xs text-slate-500 dark:text-slate-400">USN</p>
                    <p className="text-sm font-medium text-slate-900 dark:text-white font-mono">{profile.usn}</p>
                  </div>
                  <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Department</p>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{profile.department || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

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

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Submit Grievance Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              <div className="p-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                      <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {showForm ? 'New Grievance' : 'Submit Grievance'}
                    </h2>
                  </div>
                  {showForm && (
                    <button
                      onClick={() => setShowForm(false)}
                      className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              <div className="p-6">
                {!showForm ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 mb-4">
                      Have an issue? Submit a grievance and we'll help resolve it.
                    </p>
                    <button
                      onClick={() => setShowForm(true)}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      New Grievance
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitGrievance} className="space-y-5 animate-fade-in">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Title
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Brief description of your issue"
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Description
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Provide detailed information about your issue..."
                        rows={4}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        required
                      >
                        <option value="">Select a category</option>
                        {categories.map(cat => (
                          <option key={cat.value} value={cat.value}>
                            {cat.icon} {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-400 disabled:to-slate-400 text-white font-medium rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 disabled:shadow-none"
                      >
                        {submitting ? (
                          <>
                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Submitting...
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Submit
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowForm(false)}
                        className="px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-xl transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Grievances List Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden animate-fade-in-up" style={{ animationDelay: '150ms' }}>
              <div className="p-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                      Your Grievances
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {grievances.length} {grievances.length === 1 ? 'grievance' : 'grievances'} submitted
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full border-4 border-slate-200 dark:border-slate-700" />
                      <div className="absolute inset-0 w-10 h-10 rounded-full border-4 border-transparent border-t-blue-500 animate-spin" />
                    </div>
                  </div>
                ) : grievances.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                      </svg>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400">
                      No grievances submitted yet
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                    {grievances.map((grievance, index) => {
                      const statusConfig = getStatusConfig(grievance.status)
                      return (
                        <div
                          key={grievance.id}
                          className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-200 animate-fade-in-up"
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <h3 className="font-medium text-slate-900 dark:text-white">
                              {grievance.title}
                            </h3>
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                              {statusConfig.icon}
                              {grievance.status?.toUpperCase()}
                            </span>
                          </div>
                          
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-3 line-clamp-2">
                            {grievance.description}
                          </p>

                          {grievance.dean_feedback && (
                            <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50 rounded-lg">
                              <p className="text-xs font-medium text-blue-700 dark:text-blue-300 mb-1">Dean's Response:</p>
                              <p className="text-sm text-blue-800 dark:text-blue-200">{grievance.dean_feedback}</p>
                            </div>
                          )}

                          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                              </svg>
                              {grievance.complaint || grievance.category || 'General'}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {new Date(grievance.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Club Memberships Section */}
          <div className="mt-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/30 flex items-center justify-center">
                  <svg className="w-5 h-5 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Club Memberships</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Your active club memberships and roles</p>
                </div>
                <span className="px-3 py-1.5 text-sm font-medium rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300">
                  {clubMemberships.length} clubs
                </span>
              </div>
            </div>

            <div className="p-6">
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-4"></div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Loading club memberships...</p>
                </div>
              ) : clubMemberships.length > 0 ? (
                <div className="grid gap-4">
                  {clubMemberships.map((membership: any, index: number) => (
                    <div
                      key={membership.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-slate-900 dark:text-white truncate">
                              {membership.club_name}
                            </h3>
                            <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 shrink-0">
                              {membership.role || 'Member'}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-300 mb-2 line-clamp-2">
                            {membership.club_description || 'No description available'}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                            {membership.activity_points && (
                              <span className="inline-flex items-center gap-1">
                                <svg className="w-3.5 h-3.5 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                                {membership.activity_points} points
                              </span>
                            )}
                            {membership.joined_date && (
                              <span className="inline-flex items-center gap-1">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                Joined {new Date(membership.joined_date).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mb-2 font-medium">No Club Memberships</p>
                  <p className="text-sm text-slate-500 dark:text-slate-500">
                    You're not currently a member of any clubs. Join clubs to participate in activities and earn points!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
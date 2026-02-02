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
import { getStudentProfile, getStudentGrievances, submitGrievance } from '@/lib/api'
import { useTheme } from '@/lib/theme-provider'
import Link from 'next/link'

export default function StudentDashboard() {
  const { user, token } = useAuth()
  const { theme } = useTheme()
  const [profile, setProfile] = useState<any>(null)
  const [grievances, setGrievances] = useState<any[]>([])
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
      const [profileRes, grievancesRes] = await Promise.all([
        getStudentProfile(),
        getStudentGrievances(),
      ])

      setProfile(profileRes.data)
      setGrievances(grievancesRes.data.grievances || [])
    } catch (err: any) {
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

  return (
    <AuthGuard requiredRole="student">
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
              Student Dashboard
            </h1>
            {profile && (
              <div className="text-slate-600 dark:text-slate-300 space-y-1">
                <p>
                  <span className="font-semibold">📧 Name:</span> {profile.name}
                </p>
                <p>
                  <span className="font-semibold">📧 Email:</span> {profile.email}
                </p>
                <p>
                  <span className="font-semibold">🎓 USN:</span> {profile.usn}
                </p>
                <p>
                  <span className="font-semibold">🏢 Department:</span> {profile.department || 'N/A'}
                </p>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-6 flex items-start gap-2">
              <span className="text-xl">❌</span>
              <span>{error}</span>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-8">
            {/* Submit Grievance Form */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-8 border border-slate-100 dark:border-slate-700">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
                {showForm ? '✏️ Submit New Grievance' : '📝 Submit a Grievance'}
              </h2>

              {!showForm ? (
                <button
                  onClick={() => setShowForm(true)}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 transform hover:scale-105 shadow-lg"
                >
                  + New Grievance
                </button>
              ) : (
                <form onSubmit={handleSubmitGrievance} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                      Title
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g., WiFi not working in hostel"
                      className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Describe your issue in detail..."
                      rows={4}
                      className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition"
                    >
                      <option value="">Select Category</option>
                      <option value="WiFi Issue">📡 WiFi Issue</option>
                      <option value="Fee Issue">💰 Fee Issue</option>
                      <option value="Hostel Issue">🏠 Hostel Issue</option>
                      <option value="Food Issue">🍽️ Food Issue</option>
                      <option value="Other">📌 Other</option>
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-slate-400 disabled:to-slate-400 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 transform hover:scale-105 disabled:hover:scale-100"
                    >
                      {submitting ? '⏳ Submitting...' : '✅ Submit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="flex-1 bg-slate-400 hover:bg-slate-500 dark:bg-slate-600 dark:hover:bg-slate-500 text-white font-semibold py-3 px-4 rounded-lg transition duration-200"
                    >
                      ❌ Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Grievances List */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-8 border border-slate-100 dark:border-slate-700">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
                📋 Your Grievances ({grievances.length})
              </h2>

              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="inline-block w-6 h-6 border-3 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : grievances.length === 0 ? (
                <p className="text-slate-600 dark:text-slate-300 text-center py-8">
                  📭 No grievances submitted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {grievances.map((grievance) => (
                    <div
                      key={grievance.id}
                      className="border border-slate-200 dark:border-slate-600 rounded-lg p-4 hover:shadow-md dark:hover:shadow-slate-900/50 transition bg-slate-50 dark:bg-slate-700/50"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                          {grievance.title}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ml-2 ${grievance.status === 'resolved'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                              : grievance.status === 'assigned'
                                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
                                : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                            }`}
                        >
                          {grievance.status?.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 text-sm mb-2">
                        {grievance.description}
                      </p>

                      {grievance.dean_feedback && (
                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-3 mb-2">
                          <p className="text-xs font-semibold text-blue-800 dark:text-blue-300 mb-1">💬 Dean's Response:</p>
                          <p className="text-sm text-blue-900 dark:text-blue-200">{grievance.dean_feedback}</p>
                        </div>
                      )}

                      {(grievance.complaint || grievance.category) && (
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">🏷️ <span className="font-semibold">Category:</span> {grievance.complaint || grievance.category}</p>
                      )}

                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        📅 {new Date(grievance.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
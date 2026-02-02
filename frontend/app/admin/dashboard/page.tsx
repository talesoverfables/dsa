// 'use client'

// import { useState, useEffect } from 'react'
// import { useAuth } from '@/lib/auth-store'
// import { AuthGuard } from '@/components/AuthGuard'
// import {
//   getAllGrievances,
//   getAnalytics,
//   assignGrievance,
//   rejectGrievance,
//   getAllFaculty,
// } from '@/lib/api'
// import { useTheme } from '@/lib/theme-provider'

// export default function AdminDashboard() {
//   const { user, token } = useAuth()
//   const { theme } = useTheme()
//   const [grievances, setGrievances] = useState<any[]>([])
//   const [analytics, setAnalytics] = useState<any>(null)
//   const [faculty, setFaculty] = useState<any[]>([])
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState('')
//   const [filter, setFilter] = useState('all')
//   const [selectedGrievance, setSelectedGrievance] = useState<number | null>(null)
//   const [assignFacultyId, setAssignFacultyId] = useState('')
//   const [rejectReason, setRejectReason] = useState('')

//   useEffect(() => {
//     fetchData()
//   }, [token])

//   const fetchData = async () => {
//     if (!token) return

//     try {
//       const [grievancesRes, analyticsRes, facultyRes] = await Promise.all([
//         getAllGrievances(),
//         getAnalytics(),
//         getAllFaculty(),
//       ])

//       setGrievances(grievancesRes.data.grievances || [])
//       setAnalytics(analyticsRes.data)
//       setFaculty(facultyRes.data.faculty || [])
//     } catch (err: any) {
//       setError(err.response?.data?.detail || 'Failed to load data')
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleAssign = async (grievanceId: number) => {
//     if (!assignFacultyId) {
//       alert('Please select a faculty member')
//       return
//     }

//     try {
//       await assignGrievance(grievanceId, assignFacultyId)
//       setAssignFacultyId('')
//       setSelectedGrievance(null)
//       await fetchData()
//     } catch (err: any) {
//       setError(err.response?.data?.detail || 'Failed to assign grievance')
//     }
//   }

//   const handleReject = async (grievanceId: number) => {
//     if (!rejectReason.trim()) {
//       alert('Please provide a rejection reason')
//       return
//     }

//     try {
//       await rejectGrievance(grievanceId, rejectReason)
//       setRejectReason('')
//       setSelectedGrievance(null)
//       await fetchData()
//     } catch (err: any) {
//       setError(err.response?.data?.detail || 'Failed to reject grievance')
//     }
//   }

//   const filteredGrievances =
//     filter === 'all'
//       ? grievances
//       : grievances.filter((g) => g.status === filter)

//   return (
//     <AuthGuard requiredRole="dean">
//       <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
//         <div className="max-w-7xl mx-auto px-4 py-8">
//           <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-8">
//             ⚙️ Admin Dashboard
//           </h1>

//           {error && (
//             <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-6 flex items-start gap-2">
//               <span className="text-xl">❌</span>
//               <span>{error}</span>
//             </div>
//           )}

//           {/* Analytics Cards */}
//           {analytics && (
//             <div className="grid md:grid-cols-4 gap-4 mb-8">
//               <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-xl transition">
//                 <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">
//                   📊 Total Grievances
//                 </h3>
//                 <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
//                   {analytics.total_grievances}
//                 </p>
//               </div>

//               <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-xl transition">
//                 <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">
//                   ⏳ Submitted
//                 </h3>
//                 <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
//                   {analytics.status_breakdown?.submitted || 0}
//                 </p>
//               </div>

//               <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-xl transition">
//                 <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">
//                   🔄 Assigned
//                 </h3>
//                 <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
//                   {analytics.status_breakdown?.assigned || 0}
//                 </p>
//               </div>

//               <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-xl transition">
//                 <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">
//                   ✅ Resolved
//                 </h3>
//                 <p className="text-3xl font-bold text-green-600 dark:text-green-400">
//                   {analytics.status_breakdown?.resolved || 0}
//                 </p>
//               </div>
//             </div>
//           )}

//           {/* Resolution Rate */}
//           {analytics && (
//             <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl shadow-lg dark:shadow-2xl p-8 mb-8 border border-green-200 dark:border-green-700">
//               <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
//                 📈 Resolution Rate
//               </h2>
//               <p className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-400 dark:to-emerald-400 bg-clip-text text-transparent">
//                 {analytics.resolution_rate}
//               </p>
//             </div>
//           )}

//           {/* Grievances Table */}
//           <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-8 border border-slate-100 dark:border-slate-700">
//             <div className="flex justify-between items-center mb-8 gap-4 flex-wrap">
//               <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
//                 📋 All Grievances ({grievances.length})
//               </h2>
//               <div className="flex gap-2 flex-wrap">
//                 {['all', 'submitted', 'assigned', 'resolved'].map((status) => (
//                   <button
//                     key={status}
//                     onClick={() => setFilter(status)}
//                     className={`px-4 py-2 rounded-lg font-semibold transition ${
//                       filter === status
//                         ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
//                         : 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-slate-300 dark:hover:bg-slate-600'
//                     }`}
//                   >
//                     {status === 'all' ? '📌 All' : status === 'submitted' ? '📝 Submitted' : status === 'assigned' ? '🔄 Assigned' : '✅ Resolved'}
//                   </button>
//                 ))}
//               </div>
//             </div>

//             {loading ? (
//               <div className="flex items-center justify-center py-12">
//                 <div className="inline-block w-8 h-8 border-3 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin"></div>
//               </div>
//             ) : filteredGrievances.length === 0 ? (
//               <p className="text-slate-600 dark:text-slate-300 text-center py-12">
//                 📭 No grievances to display.
//               </p>
//             ) : (
//               <div className="overflow-x-auto">
//                 <table className="w-full">
//                   <thead>
//                     <tr className="border-b-2 border-slate-300 dark:border-slate-600">
//                       <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
//                         Title
//                       </th>
//                       <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
//                         Student Name
//                       </th>
//                       <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
//                         Student USN
//                       </th>
//                       <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
//                         Status
//                       </th>
//                       <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
//                         Assigned To
//                       </th>
//                       <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">
//                         Actions
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {filteredGrievances.map((grievance) => (
//                       <tr
//                         key={grievance.id}
//                         className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition"
//                       >
//                         <td className="py-4 px-4">
//                           <div>
//                             <p className="font-semibold text-slate-900 dark:text-white">
//                               {grievance.title}
//                             </p>
//                             <p className="text-sm text-slate-600 dark:text-slate-400">
//                               {grievance.description?.substring(0, 50)}...
//                             </p>
//                           </div>
//                         </td>
//                         <td className="py-4 px-4 text-slate-600 dark:text-slate-300 font-mono">
//                           {grievance.student_name}
//                         </td>
//                          <td className="py-4 px-4 text-slate-600 dark:text-slate-300 font-mono">
//                           {grievance.student_usn}
//                         </td>
//                         <td className="py-4 px-4">
//                           <span
//                             className={`px-3 py-1 rounded-full text-xs font-semibold ${
//                               grievance.status === 'resolved'
//                                 ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
//                                 : grievance.status === 'assigned'
//                                 ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
//                                 : grievance.status === 'rejected'
//                                 ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
//                                 : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
//                             }`}
//                           >
//                             {grievance.status?.toUpperCase()}
//                           </span>
//                         </td>
//                         <td className="py-4 px-4 text-slate-600 dark:text-slate-300">
//                           {grievance.assigned_to || '-'}
//                         </td>
//                         <td className="py-4 px-4">
//                           {grievance.status === 'submitted' && (
//                             <button
//                               onClick={() => setSelectedGrievance(grievance.id)}
//                               className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-sm font-semibold rounded-lg transition duration-200 transform hover:scale-105 shadow-md"
//                             >
//                               ⚡ Assign/Reject
//                             </button>
//                           )}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>

//           {/* Assign/Reject Modal */}
//           {selectedGrievance !== null && (
//             <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
//               <div className="bg-white dark:bg-slate-800 rounded-xl p-8 max-w-md w-full shadow-2xl border border-slate-100 dark:border-slate-700">
//                 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
//                   ⚙️ Assign or Reject Grievance
//                 </h3>

//                 <div className="mb-6">
//                   <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
//                     Assign to Faculty
//                   </label>
//                   <select
//                     value={assignFacultyId}
//                     onChange={(e) => setAssignFacultyId(e.target.value)}
//                     className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition"
//                   >
//                     <option value="">Select Faculty Member</option>
//                     {faculty.map((f) => (
//                       <option key={f.id} value={f.id}>
//                         {f.id}
//                       </option>
//                     ))}
//                   </select>
//                   <button
//                     onClick={() => handleAssign(selectedGrievance)}
//                     className="mt-3 w-full px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold rounded-lg transition duration-200 transform hover:scale-105 shadow-lg"
//                   >
//                     ✅ Assign
//                   </button>
//                 </div>

//                 <div className="border-t border-slate-300 dark:border-slate-600 my-6"></div>

//                 <div className="mb-6">
//                   <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
//                     Reject with Reason
//                   </label>
//                   <textarea
//                     value={rejectReason}
//                     onChange={(e) => setRejectReason(e.target.value)}
//                     placeholder="Explain why this grievance is being rejected..."
//                     rows={3}
//                     className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition"
//                   />
//                   <button
//                     onClick={() => handleReject(selectedGrievance)}
//                     className="mt-3 w-full px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold rounded-lg transition duration-200 transform hover:scale-105 shadow-lg"
//                   >
//                     ❌ Reject
//                   </button>
//                 </div>

//                 <button
//                   onClick={() => setSelectedGrievance(null)}
//                   className="w-full px-4 py-3 bg-slate-400 dark:bg-slate-600 hover:bg-slate-500 dark:hover:bg-slate-500 text-white font-semibold rounded-lg transition duration-200"
//                 >
//                   ⬅️ Cancel
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </AuthGuard>
//   )
// }


'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-store'
import { AuthGuard } from '@/components/AuthGuard'
import {
  getAllGrievances,
  getGrievancesByType,
  getAnalytics,
  getCategoryCounts,
  assignGrievance,
  rejectGrievance,
  submitDeanFeedback,
  updateGrievanceStatus,
  getAllFaculty,
} from '@/lib/api'
import { useTheme } from '@/lib/theme-provider'
import { ToastProvider, useToast } from '@/components/Toast'
import { Spinner } from '@/components/Spinner'

// Wrapper returns provider; inner component uses the toast hook
export default function AdminDashboard() {
  return (
    <AuthGuard requiredRole="dean">
      <ToastProvider>
        <AdminDashboardInner />
      </ToastProvider>
    </AuthGuard>
  )
}

function AdminDashboardInner() {
  const { user, token } = useAuth()
  const { theme } = useTheme()
  const [grievances, setGrievances] = useState<any[]>([])
  const [analytics, setAnalytics] = useState<any>(null)
  const [categoryCounts, setCategoryCounts] = useState<any>(null)
  const [faculty, setFaculty] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [selectedGrievance, setSelectedGrievance] = useState<number | null>(null)
  const [assignFacultyId, setAssignFacultyId] = useState('')
  const [rejectReason, setRejectReason] = useState('')
  // New UI state for categorized view and detail modal
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [categoryGrievances, setCategoryGrievances] = useState<any[]>([])
  const [categoryLoading, setCategoryLoading] = useState(false)
  const [activeGrievance, setActiveGrievance] = useState<any | null>(null)
  const [deanFeedback, setDeanFeedback] = useState('')
  const [showRejectConfirm, setShowRejectConfirm] = useState(false)

  const { show } = useToast()

  const [assignLoading, setAssignLoading] = useState(false)
  const [resolveLoading, setResolveLoading] = useState(false)
  const [rejectLoading, setRejectLoading] = useState(false)
  const [feedbackLoading, setFeedbackLoading] = useState(false)

  useEffect(() => {
    fetchData()
  }, [token])

  const fetchData = async () => {
    if (!token) return

    try {
      const [grievancesRes, analyticsRes, categoryCountsRes, facultyRes] = await Promise.all([
        getAllGrievances(),
        getAnalytics(),
        getCategoryCounts(),
        getAllFaculty(),
      ])

      setGrievances(grievancesRes.data.grievances || [])
      setAnalytics(analyticsRes.data)
      setCategoryCounts(categoryCountsRes.data.category_counts || {})
      setFaculty(facultyRes.data.faculty || [])
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  // Fetch grievances for a specific category (used when a category is selected).
  const fetchCategoryGrievances = async (category: string | null) => {
    if (!category || !token) {
      setCategoryGrievances([])
      return
    }
    setCategoryLoading(true)
    try {
      const map: Record<string, string> = {
        'wifi issue': 'wifiissue',
        'fees issue': 'feesissue',
        'hostel issue': 'hostelissue',
        'hostel food issue': 'hostelfoodissue',
        'other': 'other',
      }
      const typeParam = map[category.toLowerCase()] || category
      const res = await getGrievancesByType(typeParam)
      setCategoryGrievances(res.data.grievances || [])
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load category grievances')
    } finally {
      setCategoryLoading(false)
    }
  }

  const handleAssign = async (grievanceId: number) => {
    if (!assignFacultyId) {
      // nicer toast
      try { show('Please select a faculty member', 'info') } catch (e) { window.alert('Please select a faculty member') }
      return
    }

    try {
      setAssignLoading(true)
      await assignGrievance(grievanceId, assignFacultyId)
      setAssignFacultyId('')
      setSelectedGrievance(null)
      await fetchData()
      if (selectedCategory) await fetchCategoryGrievances(selectedCategory)
      try { show('Assigned successfully', 'success') } catch (e) { window.alert('Assigned successfully') }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to assign grievance')
      try { show('Failed to assign grievance', 'error') } catch (e) { window.alert('Failed to assign grievance') }
    } finally {
      setAssignLoading(false)
    }
  }

  const handleReject = async (grievanceId: number) => {
    if (!rejectReason.trim()) {
      try { show('Please provide a rejection reason', 'info') } catch (e) { window.alert('Please provide a rejection reason') }
      return
    }

    try {
      setRejectLoading(true)
      await rejectGrievance(grievanceId, rejectReason)
      setRejectReason('')
      setSelectedGrievance(null)
      await fetchData()
      if (selectedCategory) await fetchCategoryGrievances(selectedCategory)
      try { show('Grievance rejected', 'success') } catch (e) { window.alert('Grievance rejected') }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to reject grievance')
      try { show('Failed to reject grievance', 'error') } catch (e) { window.alert('Failed to reject grievance') }
    } finally {
      setRejectLoading(false)
    }
  }

  // Open detail modal for a grievance (from category table)
  const openGrievanceDetails = (g: any) => {
    setActiveGrievance(g)
    setDeanFeedback('')
    setShowRejectConfirm(false)
  }

  // Mark grievance resolved (local update + user feedback)
  const handleResolve = async (grievanceId: number) => {
    try {
      setResolveLoading(true)
      await updateGrievanceStatus(grievanceId, 'resolved')
      await fetchData()
      if (selectedCategory) await fetchCategoryGrievances(selectedCategory)
      try { show('Issue is resolved', 'success') } catch (e) { window.alert('Issue is resolved') }
      setActiveGrievance(null)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to resolve grievance')
      try { show('Failed to resolve grievance', 'error') } catch (e) { window.alert('Failed to resolve grievance') }
    } finally {
      setResolveLoading(false)
    }
  }

  // Trigger reject confirm modal
  const handleRejectConfirm = () => {
    setShowRejectConfirm(true)
  }

  // Confirm and perform rejection from detail modal
  const handleConfirmReject = async () => {
    if (!activeGrievance) return
    try {
      setRejectLoading(true)
      await rejectGrievance(activeGrievance.id, deanFeedback || 'Rejected by dean')
      await fetchData()
      if (selectedCategory) await fetchCategoryGrievances(selectedCategory)
      setShowRejectConfirm(false)
      setActiveGrievance(null)
      try { show('Issue has been rejected', 'success') } catch (e) { window.alert('Issue has been rejected') }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to reject grievance')
      try { show('Failed to reject grievance', 'error') } catch (e) { window.alert('Failed to reject grievance') }
    } finally {
      setRejectLoading(false)
    }
  }

  const filteredGrievances =
    filter === 'all'
      ? grievances
      : grievances.filter((g) => g.status === filter)

  // When a category is selected we fetch from the server only that category using the type query param.
  const categoryFilteredGrievances = selectedCategory ? categoryGrievances : []

  // derive selected grievance object for modal display
  const selectedGrievanceObj =
    selectedGrievance !== null
      ? (grievances.find((g) => g.id === selectedGrievance) || categoryGrievances.find((g) => g.id === selectedGrievance) || null)
      : null

  // Handlers for resolve/reject actions initiated from the modal triggered by the Resolve/Reject button
  const handleResolveSelected = async (grievanceId: number | null) => {
    if (!grievanceId) return
    try {
      setResolveLoading(true)
      await updateGrievanceStatus(grievanceId, 'resolved')
      await fetchData()
      if (selectedCategory) await fetchCategoryGrievances(selectedCategory)
      try { show('Grievance resolved', 'success') } catch (e) { window.alert('Grievance resolved') }
      setSelectedGrievance(null)
      setDeanFeedback('')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to resolve grievance')
      try { show('Failed to resolve grievance', 'error') } catch (e) { window.alert('Failed to resolve grievance') }
    } finally {
      setResolveLoading(false)
    }
  }

  const handleRejectSelected = async (grievanceId: number | null) => {
    if (!grievanceId) return
    try {
      setRejectLoading(true)
      await rejectGrievance(grievanceId, deanFeedback || 'Rejected by dean')
      await fetchData()
      if (selectedCategory) await fetchCategoryGrievances(selectedCategory)
      try { show('Grievance rejected', 'success') } catch (e) { window.alert('Grievance rejected') }
      setSelectedGrievance(null)
      setDeanFeedback('')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to reject grievance')
      try { show('Failed to reject grievance', 'error') } catch (e) { window.alert('Failed to reject grievance') }
    } finally {
      setRejectLoading(false)
    }
  }

  const handleSubmitFeedback = async (grievanceId: number | null) => {
    if (!grievanceId) return
    if (!deanFeedback.trim()) {
      try { show('Please enter feedback', 'info') } catch (e) { window.alert('Please enter feedback') }
      return
    }
    try {
      setFeedbackLoading(true)
      await submitDeanFeedback(grievanceId, deanFeedback)
      await fetchData()
      if (selectedCategory) await fetchCategoryGrievances(selectedCategory)
      try { show('Feedback submitted successfully', 'success') } catch (e) { window.alert('Feedback submitted successfully') }
      // Don't close modal or clear feedback - allow dean to resolve/reject later
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit feedback')
      try { show('Failed to submit feedback', 'error') } catch (e) { window.alert('Failed to submit feedback') }
    } finally {
      setFeedbackLoading(false)
    }
  }


  useEffect(() => {
    if (!selectedCategory || !token) {
      setCategoryGrievances([])
      return
    }

    // Re-use the helper which fetches category grievances and handles loading/error state.
    fetchCategoryGrievances(selectedCategory)
  }, [selectedCategory, token])

  return (
    <AuthGuard requiredRole="dean">
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-8">
            ⚙️ Admin Dashboard
          </h1>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-6 flex items-start gap-2">
              <span className="text-xl">❌</span>
              <span>{error}</span>
            </div>
          )}

          {/* Analytics Cards */}
          {analytics && (
            <div className="grid md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-xl transition">
                <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">
                  📊 Total Grievances
                </h3>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
                  {analytics.total_grievances}
                </p>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-xl transition">
                <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">
                  ⏳ Submitted
                </h3>
                <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                  {analytics.status_breakdown?.submitted || 0}
                </p>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-xl transition">
                <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">
                  ❌ Rejected
                </h3>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {analytics.status_breakdown?.rejected || 0}
                </p>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-6 border border-slate-100 dark:border-slate-700 hover:shadow-xl transition">
                <h3 className="text-slate-600 dark:text-slate-300 text-sm font-semibold mb-2">
                  ✅ Resolved
                </h3>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {analytics.status_breakdown?.resolved || 0}
                </p>
              </div>
            </div>
          )}

          {/* Resolution Rate */}
          {analytics && (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl shadow-lg dark:shadow-2xl p-8 mb-8 border border-green-200 dark:border-green-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                📈 Resolution Rate
              </h2>
              <p className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-400 dark:to-emerald-400 bg-clip-text text-transparent">
                {analytics.resolution_rate}
              </p>
            </div>
          )}

          {/* Grievances Table */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-8 border border-slate-100 dark:border-slate-700">
            {/* <div className="flex justify-between items-center mb-8 gap-4 flex-wrap">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                📋 All Grievances ({grievances.length})
              </h2>
              <div className="flex gap-2 flex-wrap">
                {['all', 'submitted', 'rejected', 'resolved'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-4 py-2 rounded-lg font-semibold transition ${
                      filter === status
                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white hover:bg-slate-300 dark:hover:bg-slate-600'
                    }`}
                  >
                    {status === 'all' ? '📌 All' : status === 'submitted' ? '📝 Submitted' : status === 'rejected' ? '❌ Rejected' : '✅ Resolved'}
                  </button>
                ))}
              </div>
            </div> */}

            {/* Category cards shown only when viewing All */}
            {filter === 'all' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                {[
                  { key: 'wifi issue', label: 'WiFi Issue', icon: '📶' },
                  { key: 'fees issue', label: 'Fees Issue', icon: '💳' },
                  { key: 'hostel issue', label: 'Hostel Issue', icon: '🏠' },
                  { key: 'hostel food issue', label: 'Food Issue', icon: '🍽️' },
                  { key: 'other', label: 'Other', icon: '🔧' },
                ].map((cat) => {
                  const count = categoryCounts ? (categoryCounts[cat.key] || 0) : 0
                  return (
                    <button
                      key={cat.key}
                      onClick={() => setSelectedCategory(cat.key)}
                      className={`rounded-lg p-5 text-left bg-white dark:bg-slate-800 shadow-md hover:shadow-lg border border-slate-100 dark:border-slate-700 transition flex flex-col justify-between ${selectedCategory === cat.key ? 'ring-2 ring-blue-500' : ''
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-600 dark:text-slate-300 font-semibold">{cat.label}</p>
                          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{count}</p>
                        </div>
                        <div className="text-3xl text-slate-400">{cat.icon}</div>
                      </div>
                      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Click to view grievances in this category</p>
                    </button>
                  )
                })}
              </div>
            )}

            {/* If a category is selected, show its complaints in a table */}
            {selectedCategory && (
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg dark:shadow-2xl p-6 border border-slate-100 dark:border-slate-700 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-slate-900 dark:text-white">Grievances - {selectedCategory}</h2>
                  <div className="flex gap-2">
                    <button onClick={() => setSelectedCategory(null)} className="px-3 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white">⬅️ Back</button>
                  </div>
                </div>

                {categoryLoading ? (
                  <div className="flex items-center justify-center py-6">
                    <Spinner />
                  </div>
                ) : categoryFilteredGrievances.length === 0 ? (
                  <p className="text-slate-600 dark:text-slate-300">No complaints in this category.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-slate-300 dark:border-slate-600">
                          <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">USN</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">Name</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">Complaint</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">Status</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {categoryFilteredGrievances.map((grievance) => (
                          <tr
                            key={grievance.id}
                            className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition"
                          >
                            <td className="py-4 px-4 text-slate-600 dark:text-slate-300 font-mono">{grievance.student_usn}</td>
                            <td className="py-4 px-4 text-slate-600 dark:text-slate-300">{grievance.student_name}</td>
                            <td className="py-4 px-4">
                              <div>
                                <p className="font-semibold text-slate-900 dark:text-white">{grievance.title}</p>
                                <p className="text-sm text-slate-600 dark:text-slate-400">{grievance.description?.substring(0, 70)}...</p>
                              </div>
                            </td>
                            {/* <td className="py-4 px-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                grievance.status === 'resolved'
                                  ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                                  : grievance.status === 'assigned'
                                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
                                  : grievance.status === 'rejected'
                                  ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                                  : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                              }`}>{grievance.status?.toUpperCase()}</span>
                            </td> */}
                            <td className="py-4 px-4">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${grievance.status === 'resolved'
                                  ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                                  : grievance.status === 'assigned'
                                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
                                    : grievance.status === 'rejected'
                                      ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                                      : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                                  }`}
                              >
                                {grievance.status?.toUpperCase()}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              {grievance.status === 'submitted' ? (
                                <button
                                  onClick={() => setSelectedGrievance(grievance.id)}
                                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-sm font-semibold rounded-lg transition duration-200 transform hover:scale-105 shadow-md"
                                >
                                  ⚡ Resolve/Reject
                                </button>
                              ) : (grievance.status === 'resolved' || grievance.status === 'rejected') ? (
                                <span className="inline-block px-3 py-1 rounded-full text-sm font-semibold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">Completed</span>
                              ) : null}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="inline-block w-8 h-8 border-3 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : filteredGrievances.length === 0 ? (
              <p className="text-slate-600 dark:text-slate-300 text-center py-12">
                📭 No grievances to display.
              </p>
            ) : null}
          </div>

          {/* Assign/Reject Modal (now Resolve/Reject modal with student details) */}
          {selectedGrievance !== null && (
            <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-slate-800 rounded-xl p-8 max-w-md w-full shadow-2xl border border-slate-100 dark:border-slate-700">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
                  ⚙️ Resolve or Reject Grievance
                </h3>

                {selectedGrievanceObj ? (
                  <div className="grid grid-cols-1 gap-3 mb-4">
                    <div className="flex gap-3">
                      <label className="w-24 text-sm text-slate-600 dark:text-slate-300">USN</label>
                      <div className="flex-1 text-slate-900 dark:text-white">{selectedGrievanceObj.student_usn}</div>
                    </div>
                    <div className="flex gap-3">
                      <label className="w-24 text-sm text-slate-600 dark:text-slate-300">Name</label>
                      <div className="flex-1 text-slate-900 dark:text-white">{selectedGrievanceObj.student_name}</div>
                    </div>
                    <div className="flex gap-3">
                      <label className="w-24 text-sm text-slate-600 dark:text-slate-300">Title</label>
                      <div className="flex-1 text-slate-900 dark:text-white">{selectedGrievanceObj.title}</div>
                    </div>
                    <div className="flex gap-3">
                      <label className="w-24 text-sm text-slate-600 dark:text-slate-300">Description</label>
                      <div className="flex-1 text-slate-900 dark:text-white">{selectedGrievanceObj.description}</div>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-600 dark:text-slate-300 mb-4">Grievance not found.</p>
                )}

                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">Dean Feedback</label>
                <textarea
                  value={deanFeedback}
                  onChange={(e) => setDeanFeedback(e.target.value)}
                  rows={3}
                  placeholder="Add your feedback or reason..."
                  className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition mb-4"
                />

                <div className="space-y-3">
                  <button
                    onClick={() => handleSubmitFeedback(selectedGrievance)}
                    disabled={feedbackLoading}
                    className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg transition"
                  >
                    {feedbackLoading ? '⏳ Submitting...' : '💬 Submit Feedback'}
                  </button>

                  <div className="border-t border-slate-300 dark:border-slate-600 my-4"></div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleResolveSelected(selectedGrievance)}
                      disabled={resolveLoading}
                      className="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold rounded-lg transition"
                    >
                      {resolveLoading ? '⏳ Resolving...' : '✅ Resolve'}
                    </button>

                    <button
                      onClick={() => handleRejectSelected(selectedGrievance)}
                      disabled={rejectLoading}
                      className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold rounded-lg transition"
                    >
                      {rejectLoading ? '⏳ Rejecting...' : '❌ Reject'}
                    </button>
                  </div>

                  <button
                    onClick={() => { setSelectedGrievance(null); setDeanFeedback('') }}
                    className="w-full px-4 py-3 bg-slate-400 hover:bg-slate-500 dark:bg-slate-600 dark:hover:bg-slate-500 text-white font-semibold rounded-lg transition"
                  >
                    ⬅️ Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Detail modal for category complaints */}
          {activeGrievance && (
            <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-lg w-full shadow-2xl border border-slate-100 dark:border-slate-700">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Complaint Details</h3>

                <div className="grid grid-cols-1 gap-3 mb-4">
                  <div className="flex gap-3">
                    <label className="w-24 text-sm text-slate-600 dark:text-slate-300">USN</label>
                    <div className="flex-1 text-slate-900 dark:text-white">{activeGrievance.student_usn}</div>
                  </div>
                  <div className="flex gap-3">
                    <label className="w-24 text-sm text-slate-600 dark:text-slate-300">Name</label>
                    <div className="flex-1 text-slate-900 dark:text-white">{activeGrievance.student_name}</div>
                  </div>
                  <div className="flex gap-3">
                    <label className="w-24 text-sm text-slate-600 dark:text-slate-300">Title</label>
                    <div className="flex-1 text-slate-900 dark:text-white">{activeGrievance.title}</div>
                  </div>
                  <div className="flex gap-3">
                    <label className="w-24 text-sm text-slate-600 dark:text-slate-300">Description</label>
                    <div className="flex-1 text-slate-900 dark:text-white">{activeGrievance.description}</div>
                  </div>
                </div>

                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">Dean Feedback</label>
                <textarea
                  value={deanFeedback}
                  onChange={(e) => setDeanFeedback(e.target.value)}
                  rows={3}
                  placeholder="Add your feedback or reason..."
                  className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition mb-4"
                />

                <div className="flex gap-3">
                  <button onClick={() => handleResolve(activeGrievance.id)} className="flex-1 px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold rounded-lg transition">✅ Resolved</button>
                  <button onClick={handleRejectConfirm} className="flex-1 px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold rounded-lg transition">❌ Reject</button>
                  <button onClick={() => setActiveGrievance(null)} className="px-4 py-3 bg-slate-400 dark:bg-slate-600 hover:bg-slate-500 dark:hover:bg-slate-500 text-white font-semibold rounded-lg transition">⬅️ Close</button>
                </div>
              </div>
            </div>
          )}

          {/* Reject confirmation modal */}
          {showRejectConfirm && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-sm w-full shadow-2xl border border-slate-100 dark:border-slate-700 text-center">
                <p className="text-slate-900 dark:text-white font-semibold mb-4">Are you sure you want to reject this complaint?</p>
                <div className="flex gap-3 justify-center">
                  <button onClick={handleConfirmReject} className="px-4 py-2 bg-red-600 text-white rounded-lg">Yes</button>
                  <button onClick={() => setShowRejectConfirm(false)} className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg">No</button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </AuthGuard>
  )
}
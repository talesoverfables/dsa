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
  getAdminClubRequests,
  approveClubActivityRequest,
  rejectClubActivityRequest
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
  const [clubRequests, setClubRequests] = useState<any[]>([])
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
      const [grievancesRes, analyticsRes, categoryCountsRes, facultyRes, clubRequestsRes] = await Promise.all([
        getAllGrievances(),
        getAnalytics(),
        getCategoryCounts(),
        getAllFaculty(),
        getAdminClubRequests()
      ])

      setGrievances(grievancesRes.data.grievances || [])
      setAnalytics(analyticsRes.data)
      setCategoryCounts(categoryCountsRes.data.category_counts || {})
      setFaculty(facultyRes.data.faculty || [])
      setClubRequests(clubRequestsRes.data.requests || [])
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

  // Club request handlers
  const handleApproveClubRequest = async (requestId: number) => {
    try {
      await approveClubActivityRequest(requestId)
      await fetchData() // Refresh data including club requests
      try { show('Club activity request approved', 'success') } catch (e) { window.alert('Club activity request approved') }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to approve club request')
      try { show('Failed to approve club request', 'error') } catch (e) { window.alert('Failed to approve club request') }
    }
  }

  const handleRejectClubRequest = async (requestId: number) => {
    try {
      await rejectClubActivityRequest(requestId)
      await fetchData() // Refresh data including club requests
      try { show('Club activity request rejected', 'success') } catch (e) { window.alert('Club activity request rejected') }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to reject club request')
      try { show('Failed to reject club request', 'error') } catch (e) { window.alert('Failed to reject club request') }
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

  /* Premium stats cards data for the dashboard */
  const statsCards = analytics ? [
    { 
      label: 'Total Grievances', 
      value: analytics.total_grievances, 
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-500/10',
      borderColor: 'border-blue-100 dark:border-blue-500/20'
    },
    { 
      label: 'Submitted', 
      value: analytics.status_breakdown?.submitted || 0, 
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-50 dark:bg-amber-500/10',
      borderColor: 'border-amber-100 dark:border-amber-500/20'
    },
    { 
      label: 'Rejected', 
      value: analytics.status_breakdown?.rejected || 0, 
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-50 dark:bg-red-500/10',
      borderColor: 'border-red-100 dark:border-red-500/20'
    },
    { 
      label: 'Resolved', 
      value: analytics.status_breakdown?.resolved || 0, 
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-500/10',
      borderColor: 'border-emerald-100 dark:border-emerald-500/20'
    },
  ] : []

  /* Category configuration with icons for premium display */
  const categoryConfig = [
    { key: 'wifi issue', label: 'WiFi Issues', icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
      </svg>
    ), gradient: 'from-sky-500 to-blue-600' },
    { key: 'fees issue', label: 'Fees Issues', icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ), gradient: 'from-violet-500 to-purple-600' },
    { key: 'hostel issue', label: 'Hostel Issues', icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ), gradient: 'from-orange-500 to-red-600' },
    { key: 'hostel food issue', label: 'Food Issues', icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ), gradient: 'from-amber-500 to-orange-600' },
    { key: 'other', label: 'Other', icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ), gradient: 'from-slate-500 to-slate-700' },
  ]

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {/* Page Header */}
        <div className="border-b border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl sticky top-16 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                  <span className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </span>
                  Dean Dashboard
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Monitor and manage all grievances across the institution
                </p>
              </div>
              
              {/* Resolution Rate Badge */}
              {analytics && (
                <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500/10 to-green-500/10 dark:from-emerald-500/20 dark:to-green-500/20 border border-emerald-200 dark:border-emerald-500/30">
                  <div className="p-1.5 rounded-lg bg-emerald-500 text-white">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Resolution Rate</p>
                    <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{analytics.resolution_rate}</p>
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
                <div>
                  <p className="font-medium text-red-800 dark:text-red-300">Error</p>
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Analytics Stats Cards */}
          {analytics && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-fade-in-up">
              {statsCards.map((stat, idx) => (
                <div 
                  key={stat.label}
                  className={`relative overflow-hidden rounded-2xl border ${stat.borderColor} ${stat.bgColor} p-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5`}
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{stat.label}</p>
                      <p className={`mt-2 text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                    </div>
                    <div className={`p-2 rounded-xl ${stat.bgColor} ${stat.color}`}>
                      {stat.icon}
                    </div>
                  </div>
                  {/* Decorative gradient blob */}
                  <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full opacity-10 blur-2xl bg-current" />
                </div>
              ))}
            </div>
          )}

          {/* Category Cards Section */}
          <div className="mb-8 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Browse by Category
              </h2>
              {selectedCategory && (
                <button 
                  onClick={() => setSelectedCategory(null)}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Clear Filter
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {categoryConfig.map((cat, idx) => {
                const count = categoryCounts ? (categoryCounts[cat.key] || 0) : 0
                const isSelected = selectedCategory === cat.key
                return (
                  <button
                    key={cat.key}
                    onClick={() => setSelectedCategory(isSelected ? null : cat.key)}
                    className={`group relative overflow-hidden rounded-2xl p-5 text-left transition-all duration-300 hover:-translate-y-1 ${
                      isSelected 
                        ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900 shadow-lg' 
                        : 'hover:shadow-lg'
                    } bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/50`}
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    {/* Gradient overlay on hover */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                    
                    <div className="relative">
                      <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br ${cat.gradient} text-white shadow-lg mb-3`}>
                        {cat.icon}
                      </div>
                      
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">{cat.label}</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">{count}</p>
                      
                      <div className="mt-3 flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {isSelected ? 'Viewing' : 'View all'}
                        <svg className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Category Grievances Table */}
            {selectedCategory && (
              <div className="bg-white dark:bg-slate-800/80 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/50 overflow-hidden mb-6 animate-fade-in-up">
                <div className="p-6 border-b border-slate-200 dark:border-slate-700/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                        {categoryConfig.find(c => c.key === selectedCategory)?.label || selectedCategory}
                      </h2>
                      <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        {categoryFilteredGrievances.length} items
                      </span>
                    </div>
                    <button 
                      onClick={() => setSelectedCategory(null)} 
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                      </svg>
                      Back to all
                    </button>
                  </div>
                </div>

                {categoryLoading ? (
                  <div className="flex items-center justify-center py-16">
                    <Spinner />
                  </div>
                ) : categoryFilteredGrievances.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                    <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-700/50 mb-4">
                      <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                      </svg>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 font-medium">No grievances in this category</p>
                    <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">Try selecting a different category</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/50">
                          <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">USN</th>
                          <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Student</th>
                          <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Grievance</th>
                          <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</th>
                          <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                        {categoryFilteredGrievances.map((grievance, idx) => (
                          <tr
                            key={grievance.id}
                            className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                          >
                            <td className="py-4 px-6">
                              <span className="font-mono text-sm text-slate-600 dark:text-slate-400">{grievance.student_usn}</span>
                            </td>
                            <td className="py-4 px-6">
                              <p className="font-medium text-slate-900 dark:text-white">{grievance.student_name}</p>
                            </td>
                            <td className="py-4 px-6 max-w-xs">
                              <p className="font-medium text-slate-900 dark:text-white truncate">{grievance.title}</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{grievance.description?.substring(0, 60)}...</p>
                            </td>
                            <td className="py-4 px-6">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                                grievance.status === 'resolved'
                                  ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                                  : grievance.status === 'assigned'
                                  ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30'
                                  : grievance.status === 'rejected'
                                  ? 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/30'
                                  : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30'
                              }`}>
                                {grievance.status === 'resolved' && (
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                                {grievance.status === 'assigned' && (
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                )}
                                {grievance.status === 'rejected' && (
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                )}
                                {grievance.status === 'submitted' && (
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                )}
                                {grievance.status?.charAt(0).toUpperCase() + grievance.status?.slice(1)}
                              </span>
                            </td>
                            <td className="py-4 px-6">
                              {grievance.status === 'submitted' ? (
                                <button
                                  onClick={() => setSelectedGrievance(grievance.id)}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                  Take Action
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400">
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                  Processed
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

          {/* Club Activity Requests Section */}
          {!selectedCategory && (
            <div className="mt-12">
              <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-slate-700/80 p-6 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-lg">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                        Club Activity Requests
                      </h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Review and approve club activity requests
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1.5 text-sm font-medium rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300">
                    {clubRequests.filter(r => r.status === 'pending').length} pending
                  </span>
                </div>

                {clubRequests.length > 0 ? (
                  <div className="space-y-4">
                    {clubRequests.slice(0, 5).map((request: any) => (
                      <div
                        key={request.id}
                        className="flex items-start justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-slate-900 dark:text-white truncate">
                              {request.title}
                            </h3>
                            <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 shrink-0">
                              {request.club_name}
                            </span>
                            <span className={`
                              px-2 py-0.5 text-xs font-medium rounded-full shrink-0
                              ${request.status === 'pending'
                                ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
                                : request.status === 'approved'
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                                : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                              }
                            `}>
                              {request.status}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-300 mb-2 line-clamp-2">
                            {request.description}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                            <span>{request.proposed_points} points</span>
                            {request.proposed_hours && <span>{request.proposed_hours} hours</span>}
                            {request.event_date && (
                              <span>{new Date(request.event_date).toLocaleDateString()}</span>
                            )}
                          </div>
                        </div>
                        {request.status === 'pending' && (
                          <div className="flex items-center gap-2 ml-4">
                            <button
                              onClick={() => handleApproveClubRequest(request.id)}
                              className="px-3 py-1.5 text-xs font-medium text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectClubRequest(request.id)}
                              className="px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                    {clubRequests.length > 5 && (
                      <div className="text-center pt-4 border-t border-slate-200 dark:border-slate-700">
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Showing 5 of {clubRequests.length} requests •{' '}
                          <button className="text-orange-600 dark:text-orange-400 hover:underline">
                            View all club requests →
                          </button>
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                    <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <p>No club activity requests</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Loading / Empty State */}
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Spinner />
              </div>
            ) : (!selectedCategory && filteredGrievances.length === 0) ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-700/50 mb-4">
                  <svg className="w-10 h-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-lg font-medium text-slate-900 dark:text-white">No grievances yet</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Grievances will appear here once students submit them</p>
              </div>
            ) : null}
          </div>
        </div>

          {/* Resolve/Reject Modal - Premium Design */}
          {selectedGrievance !== null && (
            <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200/50 dark:border-slate-700/50 overflow-hidden animate-scale-in">
                {/* Modal Header */}
                <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-50 to-slate-100/50 dark:from-slate-800 dark:to-slate-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Take Action</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Resolve or reject this grievance</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => { setSelectedGrievance(null); setDeanFeedback('') }}
                      className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Modal Body */}
                <div className="p-6 space-y-5">
                  {/* Grievance Details Card */}
                  {selectedGrievanceObj && (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 border border-slate-200/50 dark:border-slate-600/30 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm shadow-md">
                          {selectedGrievanceObj.student_name?.charAt(0)?.toUpperCase() || 'S'}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">{selectedGrievanceObj.student_name}</p>
                          <p className="text-sm text-slate-500 dark:text-slate-400 font-mono">{selectedGrievanceObj.student_usn}</p>
                        </div>
                      </div>
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-600/30">
                        <p className="font-medium text-slate-900 dark:text-white mb-1">{selectedGrievanceObj.title}</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{selectedGrievanceObj.description}</p>
                      </div>
                    </div>
                  )}

                  {/* Feedback Input */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Dean Feedback
                    </label>
                    <textarea
                      value={deanFeedback}
                      onChange={(e) => setDeanFeedback(e.target.value)}
                      rows={3}
                      placeholder="Add your feedback or reason for the action..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600/50 bg-white dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all resize-none"
                    />
                  </div>

                  {/* Submit Feedback Button */}
                  <button
                    onClick={() => handleSubmitFeedback(selectedGrievance)}
                    disabled={feedbackLoading}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {feedbackLoading ? (
                      <>
                        <Spinner variant="dark" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        Submit Feedback Only
                      </>
                    )}
                  </button>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-200 dark:border-slate-700/50"></div>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="px-3 bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 font-medium">or take final action</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleResolveSelected(selectedGrievance)}
                      disabled={resolveLoading}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {resolveLoading ? (
                        <>
                          <Spinner variant="light" />
                          <span>Resolving...</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Resolve
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleRejectSelected(selectedGrievance)}
                      disabled={rejectLoading}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-medium rounded-xl shadow-lg shadow-red-500/25 hover:shadow-xl hover:shadow-red-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {rejectLoading ? (
                        <>
                          <Spinner variant="light" />
                          <span>Rejecting...</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Reject
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Detail Modal for Category Grievances - Premium Design */}
          {activeGrievance && (
            <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200/50 dark:border-slate-700/50 overflow-hidden animate-scale-in">
                {/* Modal Header */}
                <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-50 to-slate-100/50 dark:from-slate-800 dark:to-slate-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Grievance Details</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Review and take action</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setActiveGrievance(null)}
                      className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Modal Body */}
                <div className="p-6 space-y-5">
                  {/* Student Info */}
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 border border-slate-200/50 dark:border-slate-600/30">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      {activeGrievance.student_name?.charAt(0)?.toUpperCase() || 'S'}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900 dark:text-white">{activeGrievance.student_name}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 font-mono">{activeGrievance.student_usn}</p>
                    </div>
                    <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                      activeGrievance.status === 'resolved'
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : activeGrievance.status === 'rejected'
                        ? 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400'
                        : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400'
                    }`}>
                      {activeGrievance.status?.charAt(0).toUpperCase() + activeGrievance.status?.slice(1)}
                    </span>
                  </div>

                  {/* Grievance Content */}
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Title</label>
                      <p className="mt-1 font-medium text-slate-900 dark:text-white">{activeGrievance.title}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Description</label>
                      <p className="mt-1 text-slate-600 dark:text-slate-400 leading-relaxed">{activeGrievance.description}</p>
                    </div>
                  </div>

                  {/* Feedback Input */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Dean Feedback
                    </label>
                    <textarea
                      value={deanFeedback}
                      onChange={(e) => setDeanFeedback(e.target.value)}
                      rows={3}
                      placeholder="Add your feedback or notes..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600/50 bg-white dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all resize-none"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    <button 
                      onClick={() => handleResolve(activeGrievance.id)}
                      disabled={resolveLoading}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl transition-all disabled:opacity-50"
                    >
                      {resolveLoading ? <Spinner variant="light" /> : (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                      Resolved
                    </button>
                    <button 
                      onClick={handleRejectConfirm}
                      disabled={rejectLoading}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-medium rounded-xl shadow-lg shadow-red-500/25 hover:shadow-xl transition-all disabled:opacity-50"
                    >
                      {rejectLoading ? <Spinner variant="light" /> : (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reject Confirmation Modal - Premium Design */}
          {showRejectConfirm && (
            <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-[60] animate-fade-in">
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-slate-200/50 dark:border-slate-700/50 text-center animate-scale-in">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Confirm Rejection</h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6">Are you sure you want to reject this grievance? This action cannot be undone.</p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowRejectConfirm(false)} 
                    className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleConfirmReject} 
                    disabled={rejectLoading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl shadow-lg shadow-red-500/25 transition-all disabled:opacity-50"
                  >
                    {rejectLoading ? <Spinner variant="light" /> : 'Reject'}
                  </button>
                </div>
              </div>
            </div>
          )}

  


    </>
  )
}
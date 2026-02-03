// import axios from 'axios'

// const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// export const api = axios.create({
//   baseURL: API_URL,
//   timeout: 10000, // 10 second timeout
// })

// export const setAuthToken = (token: string) => {
//   if (token) {
//     api.defaults.headers.common['Authorization'] = `Bearer ${token}`
//   } else {
//     delete api.defaults.headers.common['Authorization']
//   }
// }

// export const signup = (email: string, password: string, name?: string, usn?: string) => {
//   return api.post('/auth/signup', {}, {
//     params: { email, password, ...(name && { name }), ...(usn && { usn }) }
//   })
// }

// export const login = (email: string, password: string) => {
//   return api.post('/auth/login', {}, {
//     params: { email, password }
//   })
// }

// export const getStudentProfile = () => {
//   return api.get('/student/profile')
// }

// export const submitGrievance = (title: string, description: string, category?: string) => {
//   return api.post('/student/grievance', {}, {
//     params: { title, description, ...(category && { category }) }
//   })
// }

// export const getStudentGrievances = () => {
//   return api.get('/student/grievances')
// }

// export const getAssignedGrievances = () => {
//   return api.get('/faculty/assigned-grievances')
// }

// export const updateGrievanceStatus = (grievanceId: number, status: string) => {
//   return api.put(`/faculty/grievance/${grievanceId}/status`, {}, {
//     params: { status }
//   })
// }

// export const getAllGrievances = (status?: string) => {
//   return api.get('/admin/all-grievances', {
//     params: { ...(status && { status }) }
//   })
// }

// export const assignGrievance = (grievanceId: number, facultyId: string) => {
//   return api.put(`/admin/grievance/${grievanceId}/assign`, {}, {
//     params: { faculty_id: facultyId }
//   })
// }

// export const rejectGrievance = (grievanceId: number, rejectionReason: string) => {
//   return api.put(`/admin/grievance/${grievanceId}/reject`, {}, {
//     params: { rejection_reason: rejectionReason }
//   })
// }

// export const getGrievanceCategories = () => {
//   return api.get('/admin/grievance-categories')
// }

// export const getAnalytics = () => {
//   return api.get('/admin/analytics')
// }

// export const getAllStudents = () => {
//   return api.get('/admin/students')
// }

// export const getAllFaculty = () => {
//   return api.get('/admin/faculty')
// }

// export const getAllClubs = () => {
//   return api.get('/admin/clubs')
// }

// export const createClub = (name: string, advisorId: string) => {
//   return api.post('/admin/club', {}, {
//     params: { name, advisor_id: advisorId }
//   })
// }

// export const uploadStudentsCSV = (file: File) => {
//   const formData = new FormData()
//   formData.append('file', file)
//   return api.post('/admin/upload-students', formData, {
//     headers: { 'Content-Type': 'multipart/form-data' }
//   })
// }

// export const getAllEvents = () => {
//   return api.get('/events')
// }

// export const getClubEvents = (clubId: number) => {
//   return api.get(`/club/${clubId}/events`)
// }

// export const createEvent = (clubId: number, title: string, description: string, date: string) => {
//   return api.post('/admin/event', {}, {
//     params: { club_id: clubId, title, description, date }
//   })
// }

// export const categorizeGrievance = (grievanceId: number, categoryId?: number, autoCategorize: boolean = true) => {
//   return api.post(`/admin/categorize-grievance/${grievanceId}`, {}, {
//     params: { ...(categoryId && { category_id: categoryId }), auto_categorize: autoCategorize }
//   })
// }

// export const getGrievanceClusters = () => {
//   return api.get('/admin/grievance-clusters')
// }

// export const groupGrievances = (categoryId: number) => {
//   return api.post('/admin/group-grievances', {}, {
//     params: { category_id: categoryId }
//   })
// }


import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000, // 10 second timeout
})

export const setAuthToken = (token: string) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete api.defaults.headers.common['Authorization']
  }
}

export const signup = (email: string, password: string, name?: string, usn?: string) => {
  return api.post('/auth/signup', {}, {
    params: { email, password, ...(name && { name }), ...(usn && { usn }) }
  })
}

export const login = (email: string, password: string) => {
  return api.post('/auth/login', {}, {
    params: { email, password }
  })
}

export const getStudentProfile = () => {
  return api.get('/student/profile')
}

export const submitGrievance = (title: string, description: string, category?: string) => {
  return api.post('/student/grievance', {}, {
    // The backend expects the selected category under the `complaint` field
    params: { title, description, ...(category && { complaint: category }) }
  })
}

export const getStudentGrievances = () => {
  return api.get('/student/grievances')
}

export const getStudentClubMemberships = () => {
  return api.get('/student/clubs')
}

export const getAssignedGrievances = () => {
  return api.get('/faculty/assigned-grievances')
}

export const updateGrievanceStatus = (grievanceId: number, status: string) => {
  return api.put(`/faculty/grievance/${grievanceId}/status`, {}, {
    params: { status }
  })
}

export const getAllGrievances = (status?: string) => {
  return api.get('/admin/all-grievances', {
    params: { ...(status && { status }) }
  })
}

// Fetch grievances filtered by type (e.g., wifiissue, feesissue, hostelissue, hostelfoodissue, other)
export const getGrievancesByType = (type: string) => {
  return api.get('/admin/all-grievances', {
    params: { type }
  })
}

export const assignGrievance = (grievanceId: number, facultyId: string) => {
  return api.put(`/admin/grievance/${grievanceId}/assign`, {}, {
    params: { faculty_id: facultyId }
  })
}

export const rejectGrievance = (grievanceId: number, rejectionReason: string) => {
  return api.put(`/admin/grievance/${grievanceId}/reject`, {}, {
    params: { rejection_reason: rejectionReason }
  })
}

export const submitDeanFeedback = (grievanceId: number, feedback: string) => {
  return api.put(`/admin/grievance/${grievanceId}/feedback`, {}, {
    params: { feedback }
  })
}


export const getGrievanceCategories = () => {
  return api.get('/admin/grievance-categories')
}

export const getAnalytics = () => {
  return api.get('/admin/analytics')
}

export const getCategoryCounts = () => {
  return api.get('/admin/category-counts')
}


export const getAllStudents = () => {
  return api.get('/admin/students')
}

export const getAllFaculty = () => {
  return api.get('/admin/faculty')
}

export const getAllClubs = () => {
  return api.get('/admin/clubs')
}

export const createClub = (name: string, advisorId: string) => {
  return api.post('/admin/club', {}, {
    params: { name, advisor_id: advisorId }
  })
}

export const uploadStudentsCSV = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/admin/upload-students', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const getAllEvents = () => {
  return api.get('/events')
}

export const getClubEvents = (clubId: number) => {
  return api.get(`/club/${clubId}/events`)
}

export const createEvent = (clubId: number, title: string, description: string, date: string) => {
  return api.post('/admin/event', {}, {
    params: { club_id: clubId, title, description, date }
  })
}

export const categorizeGrievance = (grievanceId: number, categoryId?: number, autoCategorize: boolean = true) => {
  return api.post(`/admin/categorize-grievance/${grievanceId}`, {}, {
    params: { ...(categoryId && { category_id: categoryId }), auto_categorize: autoCategorize }
  })
}

export const getGrievanceClusters = () => {
  return api.get('/admin/grievance-clusters')
}

export const groupGrievances = (categoryId: number) => {
  return api.post('/admin/group-grievances', {}, {
    params: { category_id: categoryId }
  })
}

// ======================== AICTE ACTIVITY POINTS API ========================

// Public endpoints
export const getActivityCategories = () => {
  return api.get('/activities/categories')
}

export const getActivitiesList = (categoryId?: number) => {
  return api.get('/activities/list', {
    params: { ...(categoryId && { category_id: categoryId }) }
  })
}

// Student endpoints
export const submitActivityParticipation = (
  activityId: number,
  hoursSpent: number,
  description?: string,
  proofUrl?: string,
  participationDate?: string
) => {
  return api.post('/activities/participate', {}, {
    params: {
      activity_id: activityId,
      hours_spent: hoursSpent,
      ...(description && { description }),
      ...(proofUrl && { proof_url: proofUrl }),
      ...(participationDate && { participation_date: participationDate })
    }
  })
}

export const batchSubmitActivities = (
  activityIds: number[],
  hoursPerActivity?: number[],
  description?: string,
  proofUrl?: string
) => {
  return api.post('/activities/batch-submit', {}, {
    params: {
      activity_ids: activityIds.join(','),
      ...(hoursPerActivity && { hours_per_activity: hoursPerActivity.join(',') }),
      ...(description && { description }),
      ...(proofUrl && { proof_url: proofUrl })
    }
  })
}

export const getMyParticipations = (status?: string) => {
  return api.get('/activities/my-participations', {
    params: { ...(status && { status }) }
  })
}

export const getMyActivitySummary = () => {
  return api.get('/activities/my-summary')
}

// Admin/Dean endpoints
export const getStudentActivityDetails = (usn: string) => {
  return api.get(`/activities/student/${usn}`)
}

export const assignActivityPoints = (
  usn: string,
  activityId: number,
  points: number,
  hoursSpent?: number,
  description?: string,
  remarks?: string
) => {
  return api.post('/activities/assign-points', {}, {
    params: {
      usn,
      activity_id: activityId,
      points,
      ...(hoursSpent && { hours_spent: hoursSpent }),
      ...(description && { description }),
      ...(remarks && { remarks })
    }
  })
}

export const modifyActivityPoints = (
  participationId: number,
  newPoints: number,
  remarks?: string
) => {
  return api.post('/activities/modify-points', {}, {
    params: {
      participation_id: participationId,
      new_points: newPoints,
      ...(remarks && { remarks })
    }
  })
}

export const getPendingApprovals = () => {
  return api.get('/activities/pending-approvals')
}

export const approveActivity = (
  participationId: number,
  action: 'approve' | 'reject',
  remarks?: string,
  points?: number
) => {
  return api.post('/activities/approve', {}, {
    params: {
      participation_id: participationId,
      action,
      ...(remarks && { remarks }),
      ...(points && { points })
    }
  })
}

export const batchApproveActivities = (
  participationIds: number[],
  action: 'approve' | 'reject',
  remarks?: string
) => {
  return api.post('/activities/batch-approve', {}, {
    params: {
      participation_ids: participationIds.join(','),
      action,
      ...(remarks && { remarks })
    }
  })
}

// Analytics endpoints
export const getActivityOverview = () => {
  return api.get('/activities/analytics/overview')
}

export const getYearWiseStats = () => {
  return api.get('/activities/analytics/year-wise')
}

export const getBranchWiseStats = (year?: number) => {
  return api.get('/activities/analytics/branch-wise', {
    params: { ...(year && { year }) }
  })
}

export const getActivityLeaderboard = (year?: number, departmentCode?: string, limit?: number) => {
  return api.get('/activities/analytics/leaderboard', {
    params: {
      ...(year && { year }),
      ...(departmentCode && { department_code: departmentCode }),
      ...(limit && { limit })
    }
  })
}

export const getActivityWiseStats = (categoryId?: number) => {
  return api.get('/activities/analytics/activity-wise', {
    params: { ...(categoryId && { category_id: categoryId }) }
  })
}

export const searchStudentsForActivity = (
  query?: string,
  year?: number,
  departmentCode?: string,
  hasPoints?: boolean,
  limit?: number
) => {
  return api.get('/activities/search-students', {
    params: {
      ...(query && { query }),
      ...(year && { year }),
      ...(departmentCode && { department_code: departmentCode }),
      ...(hasPoints !== undefined && { has_points: hasPoints }),
      ...(limit && { limit })
    }
  })
}

export const getAtRiskStudents = (year?: number, minThreshold?: number) => {
  return api.get('/activities/at-risk-students', {
    params: {
      ...(year && { year }),
      ...(minThreshold && { min_threshold: minThreshold })
    }
  })
}

export const getDepartmentActivityStats = () => {
  return api.get('/activities/department-stats')
}

// ======================== CLUB API ========================

// Club profile and dashboard
export const getClubProfile = () => {
  return api.get('/club/profile')
}

export const getClubMembers = () => {
  return api.get('/club/members')
}

export const getClubMemberLeaderboard = () => {
  return api.get('/club/leaderboard')
}

// Club activity requests
export const submitClubActivityRequest = (
  title: string,
  description: string,
  categoryId?: number,
  proposedPoints?: number,
  proposedHours?: number,
  eventDate?: string,
  venue?: string,
  expectedParticipants?: number
) => {
  return api.post('/club/activity-request', {}, {
    params: {
      title,
      description,
      ...(categoryId && { category_id: categoryId }),
      ...(proposedPoints && { proposed_points: proposedPoints }),
      ...(proposedHours && { proposed_hours: proposedHours }),
      ...(eventDate && { event_date: eventDate }),
      ...(venue && { venue }),
      ...(expectedParticipants && { expected_participants: expectedParticipants })
    }
  })
}

export const getClubActivityRequests = () => {
  return api.get('/club/activity-requests')
}

// Add member to club
export const addClubMember = (usn: string, role: string = 'member') => {
  return api.post('/club/add-member', {}, {
    params: { usn, role }
  })
}

// Public club endpoints
export const getPublicClubsList = () => {
  return api.get('/clubs')
}

export const getClubsLeaderboard = () => {
  return api.get('/clubs/leaderboard')
}

// Admin club request management
export const getAdminClubRequests = () => {
  return api.get('/admin/club-requests')
}

export const approveClubActivityRequest = (
  requestId: number,
  approvedPoints?: number,
  remarks?: string
) => {
  return api.put(`/admin/club-request/${requestId}/approve`, {}, {
    params: {
      ...(approvedPoints && { approved_points: approvedPoints }),
      ...(remarks && { remarks })
    }
  })
}

export const rejectClubActivityRequest = (
  requestId: number,
  remarks?: string
) => {
  return api.put(`/admin/club-request/${requestId}/reject`, {}, {
    params: {
      ...(remarks && { remarks })
    }
  })
}
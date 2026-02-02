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
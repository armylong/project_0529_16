import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Token ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authApi = {
  login: (username: string, password: string) =>
    api.post('/auth/login/', { username, password }),
  register: (data: any) => api.post('/auth/register/', data),
  logout: () => api.post('/auth/logout/'),
  getProfile: () => api.get('/auth/profile/'),
}

// Exhibition API
export const exhibitionApi = {
  getList: (params?: any) => api.get('/exhibitions/', { params }),
  getDetail: (id: number) => api.get(`/exhibitions/${id}/`),
  create: (data: any) => api.post('/exhibitions/create/', data),
  update: (id: number, data: any) => api.put(`/exhibitions/${id}/update/`, data),
  delete: (id: number) => api.delete(`/exhibitions/${id}/delete/`),
  getDashboard: () => api.get('/exhibitions/dashboard/'),
}

// Exhibitor API
export const exhibitorApi = {
  getList: (params?: any) => api.get('/exhibitors/', { params }),
  getDetail: (id: number) => api.get(`/exhibitors/${id}/`),
  create: (data: any) => api.post('/exhibitors/create/', data),
  update: (id: number, data: any) => api.put(`/exhibitors/${id}/update/`, data),
  delete: (id: number) => api.delete(`/exhibitors/${id}/delete/`),
  audit: (id: number, data: any) => api.post(`/exhibitors/${id}/audit/`, data),
  getDashboard: () => api.get('/exhibitors/dashboard/'),
}

// Booth API
export const boothApi = {
  getList: (params?: any) => api.get('/booths/', { params }),
  getDetail: (id: number) => api.get(`/booths/${id}/`),
  create: (data: any) => api.post('/booths/create/', data),
  update: (id: number, data: any) => api.put(`/booths/${id}/update/`, data),
  delete: (id: number) => api.delete(`/booths/${id}/delete/`),
  getStatistics: (params?: any) => api.get('/booths/statistics/', { params }),
  getMap: (exhibitionId: number) => api.get(`/booths/exhibition/${exhibitionId}/map/`),
}

// Service API
export const serviceApi = {
  getList: (params?: any) => api.get('/services/', { params }),
  getDetail: (id: number) => api.get(`/services/${id}/`),
  create: (data: any) => api.post('/services/create/', data),
  update: (id: number, data: any) => api.put(`/services/${id}/update/`, data),
  audit: (id: number, data: any) => api.post(`/services/${id}/audit/`, data),
  getCategories: () => api.get('/services/categories/'),
  getStatistics: (params?: any) => api.get('/services/statistics/', { params }),
}

// Construction API
export const constructionApi = {
  getList: (params?: any) => api.get('/construction/', { params }),
  getDetail: (id: number) => api.get(`/construction/${id}/`),
  create: (data: any) => api.post('/construction/create/', data),
  update: (id: number, data: any) => api.put(`/construction/${id}/update/`, data),
  updateProgress: (id: number, data: any) => api.post(`/construction/${id}/progress/`, data),
  inspect: (id: number, data: any) => api.post(`/construction/${id}/inspect/`, data),
  getDashboard: (params?: any) => api.get('/construction/dashboard/', { params }),
  getMyTasks: () => api.get('/construction/my-tasks/'),
}

// Document API
export const documentApi = {
  getList: (params?: any) => api.get('/documents/', { params }),
  getDetail: (id: number) => api.get(`/documents/${id}/`),
  create: (data: any) => api.post('/documents/create/', data),
  update: (id: number, data: any) => api.put(`/documents/${id}/update/`, data),
  submit: (id: number) => api.post(`/documents/${id}/submit/`),
  review: (id: number, data: any) => api.post(`/documents/${id}/review/`, data),
  getTemplates: () => api.get('/documents/templates/'),
  getChecklist: (params?: any) => api.get('/documents/checklist/', { params }),
  getStatistics: (params?: any) => api.get('/documents/statistics/', { params }),
}

// Issue API
export const issueApi = {
  getList: (params?: any) => api.get('/issues/', { params }),
  getDetail: (id: number) => api.get(`/issues/${id}/`),
  create: (data: any) => api.post('/issues/create/', data),
  update: (id: number, data: any) => api.put(`/issues/${id}/update/`, data),
  assign: (id: number, data: any) => api.post(`/issues/${id}/assign/`, data),
  process: (id: number) => api.post(`/issues/${id}/process/`),
  resolve: (id: number, data: any) => api.post(`/issues/${id}/resolve/`, data),
  close: (id: number) => api.post(`/issues/${id}/close/`),
  reopen: (id: number) => api.post(`/issues/${id}/reopen/`),
  addComment: (id: number, data: any) => api.post(`/issues/${id}/comments/`, data),
  getStatistics: (params?: any) => api.get('/issues/statistics/', { params }),
  getMyIssues: () => api.get('/issues/my-issues/'),
}

export default api

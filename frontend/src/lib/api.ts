import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
})

// Request interceptor for adding auth token
api.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('accessToken')
            if (token) {
                config.headers.Authorization = `Bearer ${token}`
            }
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// Response interceptor for handling token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true

            try {
                const refreshToken = localStorage.getItem('refreshToken')
                if (refreshToken) {
                    const response = await axios.post(`${API_URL}/auth/refresh`, {
                        refreshToken,
                    })

                    const { accessToken, refreshToken: newRefreshToken } = response.data.data.tokens
                    localStorage.setItem('accessToken', accessToken)
                    localStorage.setItem('refreshToken', newRefreshToken)

                    originalRequest.headers.Authorization = `Bearer ${accessToken}`
                    return api(originalRequest)
                }
            } catch (refreshError) {
                localStorage.removeItem('accessToken')
                localStorage.removeItem('refreshToken')
                window.location.href = '/login'
            }
        }

        return Promise.reject(error)
    }
)

// API helper functions
export const authApi = {
    login: (email: string, password: string) =>
        api.post('/auth/login', { email, password }),
    register: (data: any) => api.post('/auth/register', data),
    logout: () => api.post('/auth/logout'),
    getMe: () => api.get('/auth/me'),
}

export const certificateApi = {
    issue: (data: any) => api.post('/certificates', data),
    getById: (id: string) => api.get(`/certificates/${id}`),
    getMy: (params?: any) => api.get('/certificates/my', { params }),
    getOrganization: (params?: any) => api.get('/certificates', { params }),
    revoke: (id: string, reason: string) =>
        api.post(`/certificates/${id}/revoke`, { reason }),
    reactivate: (id: string) => api.post(`/certificates/${id}/reactivate`),
    bulkIssue: (formData: FormData) =>
        api.post('/certificates/bulk', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
}

export const templateApi = {
    create: (data: any) => api.post('/templates', data),
    getAll: (includeInactive?: boolean) =>
        api.get('/templates', { params: { includeInactive } }),
    getById: (id: string) => api.get(`/templates/${id}`),
    update: (id: string, data: any) => api.put(`/templates/${id}`, data),
    delete: (id: string) => api.delete(`/templates/${id}`),
    setDefault: (id: string) => api.post(`/templates/${id}/default`),
}

export const verifyApi = {
    verify: (id: string) => api.get(`/verify/${id}`),
    getLogs: (params?: any) => api.get('/admin/logs', { params }),
    getStats: (organizationId?: string) =>
        api.get('/verify/stats', { params: { organizationId } }),
}

export const adminApi = {
    getAnalytics: () => api.get('/admin/analytics'),
    getUsers: (params?: any) => api.get('/admin/users', { params }),
    updateUser: (id: string, data: any) => api.put(`/admin/users/${id}`, data),
    getOrganizations: (params?: any) => api.get('/admin/organizations', { params }),
    createOrganization: (data: any) => api.post('/admin/organizations', data),
}

export const uploadApi = {
    upload: (file: File, folder?: string) => {
        const formData = new FormData()
        formData.append('file', file)
        if (folder) formData.append('folder', folder)
        return api.post('/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })
    },
}

import axios from 'axios'
import toast from 'react-hot-toast'
import { storage } from './helpers'

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Create axios instance
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = storage.get('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response, config } = error

    // Handle unauthorized errors
    if (response?.status === 401) {
      // Try to refresh token
      const refreshToken = storage.get('refreshToken')
      if (refreshToken && !config._retry) {
        config._retry = true
        
        try {
          const refreshResponse = await axios.post(`${API_BASE_URL}/api/auth/refresh`, {
            refreshToken: refreshToken
          })
          
          const { token } = refreshResponse.data
          storage.set('token', token)
          
          // Retry the original request with new token
          config.headers.Authorization = `Bearer ${token}`
          return api(config)
        } catch (refreshError) {
          // Refresh failed, clear tokens and redirect to login
          storage.remove('token')
          storage.remove('refreshToken')
          window.location.href = '/auth/login'
          return Promise.reject(refreshError)
        }
      } else {
        // No refresh token or refresh already failed
        storage.remove('token')
        storage.remove('refreshToken')
        window.location.href = '/auth/login'
      }
    }

    // Handle other errors
    const errorMessage = response?.data?.error || 'An unexpected error occurred'
    
    // Don't show toast for certain endpoints
    const silentEndpoints = ['/auth/me']
    const shouldShowToast = !silentEndpoints.some(endpoint => 
      config.url.includes(endpoint)
    )

    if (shouldShowToast && response?.status >= 400) {
      toast.error(errorMessage)
    }

    return Promise.reject(error)
  }
)

export default api

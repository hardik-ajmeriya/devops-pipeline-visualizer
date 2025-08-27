import React, { createContext, useContext, useEffect, useState } from 'react'
import api from '../utils/api'
import { storage } from '../utils/helpers'

export const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isInitialized, setIsInitialized] = useState(false)

  // Initialize auth state
  useEffect(() => {
    initializeAuth()
  }, [])

  const initializeAuth = async () => {
    const token = storage.get('token')
    
    if (!token) {
      setIsLoading(false)
      setIsInitialized(true)
      return
    }

    try {
      const response = await api.get('/auth/me')
      setUser(response.data.user)
    } catch (error) {
      // Token is invalid, clear it
      storage.remove('token')
      storage.remove('refreshToken')
    } finally {
      setIsLoading(false)
      setIsInitialized(true)
    }
  }

  const login = async (credentials) => {
    setIsLoading(true)
    try {
      const response = await api.post('/auth/login', credentials)
      const { user, token, refreshToken } = response.data

      // Store tokens
      storage.set('token', token)
      storage.set('refreshToken', refreshToken)

      setUser(user)
      return { success: true, user }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Login failed'
      }
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (userData) => {
    setIsLoading(true)
    try {
      const response = await api.post('/auth/register', userData)
      const { user, token, refreshToken } = response.data

      // Store tokens
      storage.set('token', token)
      storage.set('refreshToken', refreshToken)

      setUser(user)
      return { success: true, user }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Registration failed'
      }
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      // Logout failed, but we'll clear local state anyway
      console.warn('Logout request failed:', error)
    }

    // Clear tokens and user state
    storage.remove('token')
    storage.remove('refreshToken')
    setUser(null)
  }

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/me', profileData)
      setUser(response.data.user)
      return { success: true, user: response.data.user }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Profile update failed'
      }
    }
  }

  const changePassword = async (passwordData) => {
    try {
      await api.put('/auth/change-password', passwordData)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Password change failed'
      }
    }
  }

  const refreshToken = async () => {
    const refreshTokenValue = storage.get('refreshToken')
    
    if (!refreshTokenValue) {
      throw new Error('No refresh token available')
    }

    try {
      const response = await api.post('/auth/refresh', {
        refreshToken: refreshTokenValue
      })
      
      const { token, refreshToken: newRefreshToken } = response.data
      
      // Update stored tokens
      storage.set('token', token)
      storage.set('refreshToken', newRefreshToken)
      
      return token
    } catch (error) {
      // Refresh failed, clear tokens and redirect to login
      storage.remove('token')
      storage.remove('refreshToken')
      setUser(null)
      throw error
    }
  }

  const value = {
    user,
    isLoading,
    isInitialized,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshToken,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

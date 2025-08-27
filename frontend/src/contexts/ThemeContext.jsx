import React, { createContext, useContext, useEffect, useState } from 'react'
import { storage } from '../utils/helpers'

export const ThemeContext = createContext({})

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('system')
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    // Load theme from localStorage or use system preference
    const savedTheme = storage.get('theme', 'system')
    setTheme(savedTheme)
    updateTheme(savedTheme)
  }, [])

  useEffect(() => {
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    
    const handleChange = () => {
      if (theme === 'system') {
        updateTheme('system')
      }
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [theme])

  const updateTheme = (newTheme) => {
    const root = window.document.documentElement
    
    if (newTheme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      
      root.classList.remove('light', 'dark')
      root.classList.add(systemTheme)
      setIsDark(systemTheme === 'dark')
    } else {
      root.classList.remove('light', 'dark')
      root.classList.add(newTheme)
      setIsDark(newTheme === 'dark')
    }
  }

  const changeTheme = (newTheme) => {
    setTheme(newTheme)
    storage.set('theme', newTheme)
    updateTheme(newTheme)
  }

  const toggleTheme = () => {
    const newTheme = isDark ? 'light' : 'dark'
    changeTheme(newTheme)
  }

  const value = {
    theme,
    isDark,
    changeTheme,
    toggleTheme,
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

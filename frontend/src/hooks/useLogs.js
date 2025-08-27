import { useState, useEffect, useCallback } from 'react'
import { logsAPI } from '../services/logs'

export function useLogs(initialFilters = {}) {
  const [logs, setLogs] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState(initialFilters)
  const [stats, setStats] = useState(null)

  // Load logs with current filters
  const loadLogs = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await logsAPI.getLogs(filters)
      setLogs(response.data.logs || [])
    } catch (err) {
      setError(err.response?.data || err)
    } finally {
      setIsLoading(false)
    }
  }, [filters])

  // Search logs
  const searchLogs = useCallback(async (query) => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await logsAPI.searchLogs(query, filters)
      setLogs(response.data.logs || [])
    } catch (err) {
      setError(err.response?.data || err)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [filters])

  // Get logs for a specific run
  const getRunLogs = useCallback(async (runId) => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await logsAPI.getRunLogs(runId)
      setLogs(response.data.logs || [])
    } catch (err) {
      setError(err.response?.data || err)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Get logs for a specific pipeline
  const getPipelineLogs = useCallback(async (pipelineId, params = {}) => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await logsAPI.getPipelineLogs(pipelineId, params)
      setLogs(response.data.logs || [])
    } catch (err) {
      setError(err.response?.data || err)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Stream logs (real-time)
  const streamLogs = useCallback(() => {
    const cleanup = logsAPI.streamLogs((newLogs) => {
      setLogs(prevLogs => [...prevLogs, ...newLogs])
    })

    return cleanup
  }, [])

  // Download logs
  const downloadLogs = useCallback(async (logsData, format = 'json') => {
    try {
      let content
      let filename
      let contentType

      switch (format) {
        case 'json':
          content = JSON.stringify(logsData, null, 2)
          filename = `logs-${new Date().toISOString().split('T')[0]}.json`
          contentType = 'application/json'
          break
        case 'csv':
          // Convert logs to CSV format
          const headers = ['timestamp', 'level', 'source', 'message']
          const csvContent = [
            headers.join(','),
            ...logsData.map(log => 
              headers.map(header => {
                const value = log[header] || ''
                return `"${value.toString().replace(/"/g, '""')}"`
              }).join(',')
            )
          ].join('\n')
          content = csvContent
          filename = `logs-${new Date().toISOString().split('T')[0]}.csv`
          contentType = 'text/csv'
          break
        default:
          content = logsData.map(log => 
            `[${log.timestamp}] ${log.level.toUpperCase()} ${log.source}: ${log.message}`
          ).join('\n')
          filename = `logs-${new Date().toISOString().split('T')[0]}.txt`
          contentType = 'text/plain'
      }

      const blob = new Blob([content], { type: contentType })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(err)
      throw err
    }
  }, [])

  // Load statistics
  const loadStats = useCallback(async (timeRange = '24h') => {
    try {
      const response = await logsAPI.getLogStats(timeRange)
      setStats(response.data.stats)
    } catch (err) {
      console.error('Failed to load log stats:', err)
    }
  }, [])

  // Update filters
  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }, [])

  // Clear logs
  const clearLogs = useCallback(() => {
    setLogs([])
    setError(null)
  }, [])

  // Load logs when component mounts or filters change
  useEffect(() => {
    loadLogs()
  }, [loadLogs])

  // Load stats when component mounts
  useEffect(() => {
    loadStats()
  }, [loadStats])

  return {
    logs,
    isLoading,
    error,
    filters,
    stats,
    searchLogs,
    getRunLogs,
    getPipelineLogs,
    streamLogs,
    downloadLogs,
    loadLogs,
    loadStats,
    updateFilters,
    clearLogs,
    refetch: loadLogs
  }
}

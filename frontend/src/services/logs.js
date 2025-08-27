// API client for logs management
import api from '../utils/api'

export const logsAPI = {
  // Get all logs with optional filtering
  getLogs: (params = {}) => {
    const queryParams = new URLSearchParams(params).toString()
    return api.get(`/logs${queryParams ? `?${queryParams}` : ''}`)
  },

  // Search logs
  searchLogs: (query, filters = {}) => {
    return api.get('/logs/search', { 
      params: { query, ...filters }
    })
  },

  // Get logs for a specific pipeline run
  getRunLogs: (runId) => {
    return api.get(`/logs/run/${runId}`)
  },

  // Get logs for a specific pipeline
  getPipelineLogs: (pipelineId, params = {}) => {
    const queryParams = new URLSearchParams(params).toString()
    return api.get(`/logs/pipeline/${pipelineId}${queryParams ? `?${queryParams}` : ''}`)
  },

  // Stream logs (WebSocket connection would be handled differently)
  streamLogs: (callback) => {
    // In a real implementation, this would create a WebSocket connection
    // For now, we'll simulate with polling
    const interval = setInterval(async () => {
      try {
        const response = await api.get('/logs/stream')
        callback(response.data)
      } catch (error) {
        console.error('Error streaming logs:', error)
      }
    }, 2000)

    return () => clearInterval(interval)
  },

  // Export logs
  exportLogs: (format = 'json', filters = {}) => {
    return api.get('/logs/export', {
      params: { format, ...filters },
      responseType: 'blob'
    })
  },

  // Get log statistics
  getLogStats: (timeRange = '24h') => {
    return api.get('/logs/stats', {
      params: { timeRange }
    })
  }
}

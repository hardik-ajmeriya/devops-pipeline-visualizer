import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Filter,
  Download,
  RefreshCw,
  Play,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Activity,
  Terminal,
  Maximize2,
  Minimize2
} from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

import { useLogs } from '../hooks/useLogs'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { StatusBadge } from '../components/ui/StatusBadge'

export default function LogsViewer() {
  const { logs, isLoading, error, searchLogs, streamLogs, downloadLogs } = useLogs()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLevel, setSelectedLevel] = useState('all')
  const [selectedSource, setSelectedSource] = useState('all')
  const [isStreaming, setIsStreaming] = useState(false)
  const [filteredLogs, setFilteredLogs] = useState([])
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [autoScroll, setAutoScroll] = useState(true)
  const logsEndRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!logs) return

    let filtered = logs

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(log =>
        log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.metadata?.pipeline && log.metadata.pipeline.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    // Filter by log level
    if (selectedLevel !== 'all') {
      filtered = filtered.filter(log => log.level === selectedLevel)
    }

    // Filter by source
    if (selectedSource !== 'all') {
      filtered = filtered.filter(log => log.source === selectedSource)
    }

    setFilteredLogs(filtered)
  }, [logs, searchTerm, selectedLevel, selectedSource])

  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [filteredLogs, autoScroll])

  const handleSearch = async () => {
    if (!searchTerm) return
    
    try {
      await searchLogs(searchTerm)
    } catch (error) {
      toast.error('Failed to search logs')
    }
  }

  const handleStartStreaming = async () => {
    try {
      setIsStreaming(true)
      await streamLogs()
      toast.success('Live streaming started')
    } catch (error) {
      toast.error('Failed to start streaming')
      setIsStreaming(false)
    }
  }

  const handleStopStreaming = () => {
    setIsStreaming(false)
    // In a real implementation, you would stop the WebSocket connection here
    toast.info('Live streaming stopped')
  }

  const handleDownloadLogs = async () => {
    try {
      await downloadLogs(filteredLogs)
      toast.success('Logs downloaded successfully')
    } catch (error) {
      toast.error('Failed to download logs')
    }
  }

  const getLogLevelColor = (level) => {
    switch (level) {
      case 'error':
        return 'text-error-600 bg-error-50'
      case 'warning':
        return 'text-warning-600 bg-warning-50'
      case 'info':
        return 'text-primary bg-primary-50'
      case 'debug':
        return 'text-muted-foreground bg-muted'
      default:
        return 'text-foreground bg-background'
    }
  }

  const getLogLevelIcon = (level) => {
    switch (level) {
      case 'error':
        return <XCircle className="h-4 w-4" />
      case 'warning':
        return <AlertTriangle className="h-4 w-4" />
      case 'info':
        return <CheckCircle2 className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  const formatLogMessage = (log) => {
    if (log.type === 'structured') {
      return JSON.stringify(log.data, null, 2)
    }
    return log.message
  }

  const uniqueSources = logs ? [...new Set(logs.map(log => log.source))] : []

  return (
    <div className={`space-y-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-background p-6' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Logs Viewer</h1>
          <p className="text-muted-foreground">
            Monitor and analyze system logs in real-time
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4 mr-2" />
            ) : (
              <Maximize2 className="h-4 w-4 mr-2" />
            )}
            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          </Button>
          {isStreaming ? (
            <Button variant="destructive" onClick={handleStopStreaming}>
              <Activity className="h-4 w-4 mr-2 animate-pulse" />
              Stop Stream
            </Button>
          ) : (
            <Button onClick={handleStartStreaming}>
              <Play className="h-4 w-4 mr-2" />
              Start Stream
            </Button>
          )}
        </div>
      </div>

      {/* Controls */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10"
              />
            </div>
            <Button onClick={handleSearch}>
              <Search className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex gap-2">
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="px-3 py-2 border border-input rounded-md bg-background text-foreground text-sm"
            >
              <option value="all">All Levels</option>
              <option value="error">Error</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
              <option value="debug">Debug</option>
            </select>

            <select
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className="px-3 py-2 border border-input rounded-md bg-background text-foreground text-sm"
            >
              <option value="all">All Sources</option>
              {uniqueSources.map(source => (
                <option key={source} value={source}>{source}</option>
              ))}
            </select>

            <Button
              variant="outline"
              onClick={handleDownloadLogs}
              disabled={filteredLogs.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>

            <Button
              variant="outline"
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>
              {filteredLogs.length} log{filteredLogs.length !== 1 ? 's' : ''}
              {isStreaming && (
                <span className="ml-2 inline-flex items-center gap-1">
                  <Activity className="h-3 w-3 animate-pulse text-primary" />
                  Live
                </span>
              )}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={autoScroll}
                onChange={(e) => setAutoScroll(e.target.checked)}
                className="rounded"
              />
              Auto-scroll
            </label>
          </div>
        </div>
      </Card>

      {/* Logs Display */}
      <Card className="flex-1" style={{ height: isFullscreen ? 'calc(100vh - 200px)' : '600px' }}>
        <div
          ref={containerRef}
          className="h-full overflow-auto p-4 font-mono text-sm bg-muted/20"
        >
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-pulse text-muted-foreground">Loading logs...</div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <AlertTriangle className="h-8 w-8 text-error-500 mx-auto mb-2" />
                <p className="text-error-600">Failed to load logs</p>
                <p className="text-muted-foreground text-xs">{error.message}</p>
              </div>
            </div>
          ) : filteredLogs.length > 0 ? (
            <div className="space-y-1">
              {filteredLogs.map((log, index) => (
                <motion.div
                  key={`${log.id || log._id || index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex items-start gap-3 p-2 rounded hover:bg-accent/50 ${getLogLevelColor(log.level)}`}
                >
                  <div className="flex items-center gap-2 text-xs text-muted-foreground min-w-0 flex-shrink-0">
                    <span>{format(new Date(log.timestamp), 'HH:mm:ss')}</span>
                  </div>
                  
                  <div className="flex items-center gap-1 min-w-0 flex-shrink-0">
                    {getLogLevelIcon(log.level)}
                    <span className="text-xs font-medium uppercase">
                      {log.level}
                    </span>
                  </div>
                  
                  <div className="text-xs text-muted-foreground min-w-0 flex-shrink-0">
                    [{log.source}]
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <pre className="whitespace-pre-wrap break-words text-foreground">
                      {formatLogMessage(log)}
                    </pre>
                    
                    {log.metadata && (
                      <div className="mt-1 text-xs text-muted-foreground">
                        {log.metadata.pipeline && (
                          <span className="mr-3">Pipeline: {log.metadata.pipeline}</span>
                        )}
                        {log.metadata.step && (
                          <span className="mr-3">Step: {log.metadata.step}</span>
                        )}
                        {log.metadata.runId && (
                          <span>Run: {log.metadata.runId.slice(0, 8)}</span>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              <div ref={logsEndRef} />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Terminal className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {searchTerm || selectedLevel !== 'all' || selectedSource !== 'all'
                    ? 'No logs match your filters'
                    : 'No logs available'
                  }
                </p>
                {!searchTerm && selectedLevel === 'all' && selectedSource === 'all' && (
                  <Button
                    className="mt-4"
                    onClick={handleStartStreaming}
                    disabled={isStreaming}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Start Streaming Logs
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Stats */}
      {!isFullscreen && filteredLogs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {['error', 'warning', 'info', 'debug'].map(level => {
            const count = filteredLogs.filter(log => log.level === level).length
            return (
              <Card key={level} className="p-4">
                <div className="flex items-center gap-2">
                  {getLogLevelIcon(level)}
                  <div>
                    <p className="text-sm text-muted-foreground capitalize">{level}</p>
                    <p className="text-2xl font-bold text-foreground">{count}</p>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

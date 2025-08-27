import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Plus,
  Search,
  Filter,
  Play,
  Pause,
  Edit3,
  Trash2,
  GitBranch,
  Clock,
  CheckCircle2,
  XCircle,
  Activity,
  MoreHorizontal,
  Eye
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

import { usePipelines } from '../hooks/usePipelines'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { StatusBadge } from '../components/ui/StatusBadge'

export default function PipelineList() {
  const navigate = useNavigate()
  const { pipelines, isLoading, error, deletePipeline, runPipeline } = usePipelines()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [filteredPipelines, setFilteredPipelines] = useState([])
  const [selectedPipelines, setSelectedPipelines] = useState([])

  useEffect(() => {
    if (!pipelines) return

    let filtered = pipelines

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(pipeline =>
        pipeline.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pipeline.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(pipeline => {
        const lastRunStatus = pipeline.lastRun?.status || 'idle'
        return lastRunStatus === statusFilter
      })
    }

    setFilteredPipelines(filtered)
  }, [pipelines, searchTerm, statusFilter])

  const handleRunPipeline = async (pipelineId, pipelineName) => {
    try {
      await runPipeline(pipelineId)
      toast.success(`Pipeline "${pipelineName}" started successfully!`)
    } catch (error) {
      toast.error(`Failed to run pipeline: ${error.message}`)
    }
  }

  const handleDeletePipeline = async (pipelineId, pipelineName) => {
    if (!confirm(`Are you sure you want to delete "${pipelineName}"? This action cannot be undone.`)) {
      return
    }

    try {
      await deletePipeline(pipelineId)
      toast.success(`Pipeline "${pipelineName}" deleted successfully!`)
    } catch (error) {
      toast.error(`Failed to delete pipeline: ${error.message}`)
    }
  }

  const handleSelectPipeline = (pipelineId) => {
    setSelectedPipelines(prev => 
      prev.includes(pipelineId)
        ? prev.filter(id => id !== pipelineId)
        : [...prev, pipelineId]
    )
  }

  const handleSelectAll = () => {
    if (selectedPipelines.length === filteredPipelines.length) {
      setSelectedPipelines([])
    } else {
      setSelectedPipelines(filteredPipelines.map(p => p._id))
    }
  }

  const handleBulkDelete = async () => {
    if (selectedPipelines.length === 0) return

    const confirmed = confirm(
      `Are you sure you want to delete ${selectedPipelines.length} pipeline(s)? This action cannot be undone.`
    )
    
    if (!confirmed) return

    try {
      await Promise.all(selectedPipelines.map(id => deletePipeline(id)))
      setSelectedPipelines([])
      toast.success(`${selectedPipelines.length} pipeline(s) deleted successfully!`)
    } catch (error) {
      toast.error(`Failed to delete pipelines: ${error.message}`)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="h-4 w-4 text-success-500" />
      case 'failed':
        return <XCircle className="h-4 w-4 text-error-500" />
      case 'running':
        return <Activity className="h-4 w-4 text-primary animate-pulse" />
      case 'cancelled':
        return <Pause className="h-4 w-4 text-warning-500" />
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />
    }
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-error-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Failed to load pipelines
          </h2>
          <p className="text-muted-foreground mb-4">
            {error.message || 'Something went wrong'}
          </p>
          <Button onClick={() => window.location.reload()}>Try again</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Pipelines</h1>
          <p className="text-muted-foreground">
            Manage and monitor your DevOps pipelines
          </p>
        </div>
        <Link to="/pipelines/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Pipeline
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search pipelines..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-input rounded-md bg-background text-foreground text-sm"
            >
              <option value="all">All Status</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="running">Running</option>
              <option value="idle">Idle</option>
            </select>

            {selectedPipelines.length > 0 && (
              <Button variant="destructive" onClick={handleBulkDelete}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete ({selectedPipelines.length})
              </Button>
            )}
          </div>
        </div>

        {filteredPipelines.length > 0 && (
          <div className="mt-4 flex items-center text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={selectedPipelines.length === filteredPipelines.length}
              onChange={handleSelectAll}
              className="mr-2"
            />
            <span>
              {selectedPipelines.length > 0 
                ? `${selectedPipelines.length} of ${filteredPipelines.length} selected`
                : `${filteredPipelines.length} pipeline(s)`
              }
            </span>
          </div>
        )}
      </Card>

      {/* Pipeline List */}
      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="h-6 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-muted rounded w-1/2 mb-4"></div>
              <div className="flex justify-between items-center">
                <div className="h-6 bg-muted rounded w-20"></div>
                <div className="h-8 bg-muted rounded w-16"></div>
              </div>
            </Card>
          ))}
        </div>
      ) : filteredPipelines.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {filteredPipelines.map((pipeline, index) => (
            <motion.div
              key={pipeline._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3 flex-1">
                    <input
                      type="checkbox"
                      checked={selectedPipelines.includes(pipeline._id)}
                      onChange={() => handleSelectPipeline(pipeline._id)}
                      className="mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-foreground truncate">
                          {pipeline.name}
                        </h3>
                        <StatusBadge status={pipeline.lastRun?.status || 'idle'} />
                      </div>
                      <p className="text-muted-foreground text-sm line-clamp-2">
                        {pipeline.description}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(`/pipelines/${pipeline._id}`)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(`/pipelines/${pipeline._id}/edit`)}
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeletePipeline(pipeline._id, pipeline.name)}
                      className="text-error-500 hover:text-error-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(pipeline.lastRun?.status || 'idle')}
                      <span className="text-muted-foreground">
                        Last run: {pipeline.lastRun
                          ? formatDistanceToNow(new Date(pipeline.lastRun.createdAt), {
                              addSuffix: true
                            })
                          : 'Never'
                        }
                      </span>
                    </div>
                    
                    {pipeline.lastRun?.duration && (
                      <span className="text-muted-foreground">
                        {Math.round(pipeline.lastRun.duration / 1000)}s
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <GitBranch className="h-4 w-4" />
                        <span>{pipeline.steps?.length || 0} steps</span>
                      </div>
                      
                      {pipeline.repository && (
                        <div className="flex items-center gap-1">
                          <span className="truncate max-w-32">
                            {pipeline.repository.split('/').pop()}
                          </span>
                        </div>
                      )}
                    </div>

                    <Button
                      onClick={() => handleRunPipeline(pipeline._id, pipeline.name)}
                      size="sm"
                      disabled={pipeline.lastRun?.status === 'running'}
                    >
                      <Play className="h-3 w-3 mr-1" />
                      {pipeline.lastRun?.status === 'running' ? 'Running...' : 'Run'}
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <Card className="p-12 text-center">
          <GitBranch className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            {searchTerm || statusFilter !== 'all' 
              ? 'No pipelines match your filters'
              : 'No pipelines yet'
            }
          </h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm || statusFilter !== 'all'
              ? 'Try adjusting your search or filter criteria'
              : 'Create your first pipeline to get started with DevOps automation'
            }
          </p>
          {(!searchTerm && statusFilter === 'all') && (
            <Link to="/pipelines/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Pipeline
              </Button>
            </Link>
          )}
        </Card>
      )}
    </div>
  )
}

import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Play,
  Pause,
  Edit3,
  Trash2,
  GitBranch,
  Clock,
  CheckCircle2,
  XCircle,
  Activity,
  ArrowLeft,
  MoreHorizontal,
  Calendar,
  User,
  Settings,
  Download,
  RefreshCw,
  AlertTriangle
} from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import toast from 'react-hot-toast'

import { usePipelines } from '../hooks/usePipelines'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { StatusBadge } from '../components/ui/StatusBadge'

export default function PipelineDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { 
    getPipelineById, 
    getPipelineRuns, 
    runPipeline, 
    deletePipeline 
  } = usePipelines()
  
  const [pipeline, setPipeline] = useState(null)
  const [runs, setRuns] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedTab, setSelectedTab] = useState('overview')

  useEffect(() => {
    loadPipelineData()
  }, [id])

  const loadPipelineData = async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      const [pipelineData, runsData] = await Promise.all([
        getPipelineById(id),
        getPipelineRuns(id)
      ])
      
      setPipeline(pipelineData)
      setRuns(runsData)
    } catch (err) {
      setError(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRunPipeline = async () => {
    try {
      await runPipeline(id)
      toast.success('Pipeline started successfully!')
      loadPipelineData() // Reload to get the new run
    } catch (error) {
      toast.error(`Failed to run pipeline: ${error.message}`)
    }
  }

  const handleDeletePipeline = async () => {
    if (!confirm(`Are you sure you want to delete "${pipeline.name}"? This action cannot be undone.`)) {
      return
    }

    try {
      await deletePipeline(id)
      toast.success('Pipeline deleted successfully!')
      navigate('/pipelines')
    } catch (error) {
      toast.error(`Failed to delete pipeline: ${error.message}`)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-success-500" />
      case 'failed':
        return <XCircle className="h-5 w-5 text-error-500" />
      case 'running':
        return <Activity className="h-5 w-5 text-primary animate-pulse" />
      case 'cancelled':
        return <Pause className="h-5 w-5 text-warning-500" />
      default:
        return <Clock className="h-5 w-5 text-muted-foreground" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
        return 'text-success-600 bg-success-50 border-success-200'
      case 'failed':
        return 'text-error-600 bg-error-50 border-error-200'
      case 'running':
        return 'text-primary bg-primary-50 border-primary-200'
      case 'cancelled':
        return 'text-warning-600 bg-warning-50 border-warning-200'
      default:
        return 'text-muted-foreground bg-muted border-muted'
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-muted rounded w-1/2"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6 animate-pulse">
              <div className="h-6 bg-muted rounded w-1/3 mb-4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-full"></div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </div>
            </Card>
          </div>
          <div className="space-y-6">
            <Card className="p-6 animate-pulse">
              <div className="h-6 bg-muted rounded w-1/2 mb-4"></div>
              <div className="space-y-3">
                <div className="h-4 bg-muted rounded w-full"></div>
                <div className="h-4 bg-muted rounded w-2/3"></div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-error-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Pipeline not found
          </h2>
          <p className="text-muted-foreground mb-4">
            The pipeline you're looking for doesn't exist or you don't have permission to view it.
          </p>
          <Link to="/pipelines">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Pipelines
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/pipelines')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-foreground">{pipeline.name}</h1>
              <StatusBadge status={pipeline.lastRun?.status || 'idle'} />
            </div>
            <p className="text-muted-foreground">{pipeline.description}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={loadPipelineData}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(`/pipelines/${id}/edit`)}
          >
            <Edit3 className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button
            onClick={handleRunPipeline}
            disabled={pipeline.lastRun?.status === 'running'}
          >
            <Play className="h-4 w-4 mr-2" />
            {pipeline.lastRun?.status === 'running' ? 'Running...' : 'Run Pipeline'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'runs', label: 'Runs' },
            { id: 'steps', label: 'Steps' },
            { id: 'settings', label: 'Settings' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {selectedTab === 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Recent Runs */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Recent Runs</h3>
                
                {runs.length > 0 ? (
                  <div className="space-y-3">
                    {runs.slice(0, 5).map((run) => (
                      <div
                        key={run._id}
                        className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          {getStatusIcon(run.status)}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-foreground">
                                Run #{run.runNumber}
                              </span>
                              <StatusBadge status={run.status} />
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(run.createdAt), 'MMM dd, yyyy at HH:mm')}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {run.duration && (
                            <span className="text-sm text-muted-foreground">
                              {Math.round(run.duration / 1000)}s
                            </span>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/runs/${run._id}`)}
                          >
                            View
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No runs yet</p>
                    <Button className="mt-4" onClick={handleRunPipeline}>
                      Run Pipeline
                    </Button>
                  </div>
                )}
              </Card>

              {/* Steps Overview */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Pipeline Steps</h3>
                
                {pipeline.steps && pipeline.steps.length > 0 ? (
                  <div className="space-y-3">
                    {pipeline.steps.map((step, index) => (
                      <div key={index} className="flex items-center gap-4 p-3 border border-border rounded-lg">
                        <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-medium">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground">{step.name}</h4>
                          <p className="text-sm text-muted-foreground">{step.description}</p>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {step.type}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No steps configured</p>
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {selectedTab === 'runs' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">All Runs</h3>
                
                {runs.length > 0 ? (
                  <div className="space-y-3">
                    {runs.map((run) => (
                      <div
                        key={run._id}
                        className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors cursor-pointer"
                        onClick={() => navigate(`/runs/${run._id}`)}
                      >
                        <div className="flex items-center gap-3">
                          {getStatusIcon(run.status)}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-foreground">
                                Run #{run.runNumber}
                              </span>
                              <StatusBadge status={run.status} />
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {formatDistanceToNow(new Date(run.createdAt), { addSuffix: true })} by {run.triggeredBy?.name || 'System'}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          {run.duration && (
                            <span className="text-sm text-muted-foreground">
                              {Math.round(run.duration / 1000)}s
                            </span>
                          )}
                          <span className="text-sm text-muted-foreground">
                            {format(new Date(run.createdAt), 'MMM dd, HH:mm')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No runs yet</p>
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {selectedTab === 'steps' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground">Pipeline Steps</h3>
                  <Button
                    variant="outline"
                    onClick={() => navigate(`/pipelines/${id}/edit`)}
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    Edit Steps
                  </Button>
                </div>
                
                {pipeline.steps && pipeline.steps.length > 0 ? (
                  <div className="space-y-4">
                    {pipeline.steps.map((step, index) => (
                      <div key={index} className="border border-border rounded-lg p-4">
                        <div className="flex items-start gap-4">
                          <div className="flex items-center justify-center w-10 h-10 bg-primary text-primary-foreground rounded-full text-sm font-medium">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="text-lg font-medium text-foreground">{step.name}</h4>
                              <span className="px-2 py-1 bg-accent text-accent-foreground text-xs rounded">
                                {step.type}
                              </span>
                            </div>
                            <p className="text-muted-foreground mb-3">{step.description}</p>
                            
                            {step.command && (
                              <div className="bg-muted p-3 rounded-md">
                                <code className="text-sm">{step.command}</code>
                              </div>
                            )}
                            
                            {step.environment && Object.keys(step.environment).length > 0 && (
                              <div className="mt-3">
                                <h5 className="text-sm font-medium text-foreground mb-2">Environment Variables</h5>
                                <div className="space-y-1">
                                  {Object.entries(step.environment).map(([key, value]) => (
                                    <div key={key} className="text-sm">
                                      <span className="text-muted-foreground">{key}:</span>{' '}
                                      <span className="font-mono">{value}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">No steps configured</p>
                    <Button onClick={() => navigate(`/pipelines/${id}/edit`)}>
                      Add Steps
                    </Button>
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {selectedTab === 'settings' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Pipeline Settings</h3>
                
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium text-foreground mb-2">Danger Zone</h4>
                    <div className="border border-error-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-medium text-error-600">Delete Pipeline</h5>
                          <p className="text-sm text-muted-foreground">
                            Once you delete a pipeline, there is no going back. Please be certain.
                          </p>
                        </div>
                        <Button
                          variant="destructive"
                          onClick={handleDeletePipeline}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Pipeline
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Pipeline Info */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Pipeline Info</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Created:</span>
                <span className="text-foreground">
                  {format(new Date(pipeline.createdAt), 'MMM dd, yyyy')}
                </span>
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Owner:</span>
                <span className="text-foreground">{pipeline.owner?.name || 'Unknown'}</span>
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <GitBranch className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Steps:</span>
                <span className="text-foreground">{pipeline.steps?.length || 0}</span>
              </div>
              
              {pipeline.repository && (
                <div className="flex items-center gap-2 text-sm">
                  <GitBranch className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Repository:</span>
                  <span className="text-foreground truncate">{pipeline.repository}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Last Run */}
          {pipeline.lastRun && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Last Run</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  {getStatusIcon(pipeline.lastRun.status)}
                  <StatusBadge status={pipeline.lastRun.status} />
                </div>
                
                <div className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(pipeline.lastRun.createdAt), { addSuffix: true })}
                </div>
                
                {pipeline.lastRun.duration && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Duration:</span>{' '}
                    <span className="text-foreground">
                      {Math.round(pipeline.lastRun.duration / 1000)}s
                    </span>
                  </div>
                )}
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/runs/${pipeline.lastRun._id}`)}
                  className="w-full"
                >
                  View Details
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

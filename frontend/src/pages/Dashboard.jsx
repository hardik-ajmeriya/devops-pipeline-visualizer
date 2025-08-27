import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  Play,
  Pause,
  Plus,
  GitBranch,
  Users,
  TrendingUp,
  AlertTriangle
} from 'lucide-react'
import toast from 'react-hot-toast'

import { useAuth } from '../hooks/useAuth'
import { usePipelines } from '../hooks/usePipelines'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { StatusBadge } from '../components/ui/StatusBadge'
import { formatDistanceToNow } from 'date-fns'

export default function Dashboard() {
  const { user } = useAuth()
  const { pipelines, runs, isLoading, error, refetch } = usePipelines()
  const [stats, setStats] = useState({
    totalPipelines: 0,
    successfulRuns: 0,
    failedRuns: 0,
    activeRuns: 0
  })

  useEffect(() => {
    if (pipelines && runs) {
      const activeRuns = runs.filter(run => run.status === 'running').length
      const successfulRuns = runs.filter(run => run.status === 'success').length
      const failedRuns = runs.filter(run => run.status === 'failed').length

      setStats({
        totalPipelines: pipelines.length,
        successfulRuns,
        failedRuns,
        activeRuns
      })
    }
  }, [pipelines, runs])

  const handleRunPipeline = async (pipelineId) => {
    try {
      // This would typically make an API call to trigger the pipeline
      toast.success('Pipeline run triggered successfully!')
      refetch()
    } catch (error) {
      toast.error('Failed to trigger pipeline run')
    }
  }

  const getRecentRuns = () => {
    if (!runs) return []
    return runs
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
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
          <AlertTriangle className="h-12 w-12 text-error-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Failed to load dashboard
          </h2>
          <p className="text-muted-foreground mb-4">
            {error.message || 'Something went wrong'}
          </p>
          <Button onClick={() => refetch()}>Try again</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {user?.name || 'there'}!
          </h1>
          <p className="text-muted-foreground">
            Here's an overview of your DevOps pipelines
          </p>
        </div>
        <Link to="/pipelines/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Pipeline
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Pipelines</p>
                <p className="text-3xl font-bold text-foreground">
                  {stats.totalPipelines}
                </p>
              </div>
              <GitBranch className="h-8 w-8 text-primary" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Runs</p>
                <p className="text-3xl font-bold text-foreground">
                  {stats.activeRuns}
                </p>
              </div>
              <Activity className="h-8 w-8 text-primary animate-pulse" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Successful Runs</p>
                <p className="text-3xl font-bold text-success-600">
                  {stats.successfulRuns}
                </p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-success-500" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Failed Runs</p>
                <p className="text-3xl font-bold text-error-600">
                  {stats.failedRuns}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-error-500" />
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Pipelines */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-foreground">
                Recent Pipelines
              </h2>
              <Link
                to="/pipelines"
                className="text-sm text-primary hover:text-primary/80"
              >
                View all
              </Link>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : pipelines?.length > 0 ? (
              <div className="space-y-4">
                {pipelines.slice(0, 5).map((pipeline) => (
                  <div
                    key={pipeline._id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-foreground">
                          {pipeline.name}
                        </h3>
                        <StatusBadge status={pipeline.lastRun?.status || 'idle'} />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {pipeline.description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Last run:{' '}
                        {pipeline.lastRun
                          ? formatDistanceToNow(new Date(pipeline.lastRun.createdAt), {
                              addSuffix: true
                            })
                          : 'Never'}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRunPipeline(pipeline._id)}
                    >
                      <Play className="h-3 w-3 mr-1" />
                      Run
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <GitBranch className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No pipelines yet</p>
                <Link to="/pipelines/new">
                  <Button className="mt-4">Create your first pipeline</Button>
                </Link>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Recent Runs */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-foreground">
                Recent Runs
              </h2>
              <Link
                to="/runs"
                className="text-sm text-primary hover:text-primary/80"
              >
                View all
              </Link>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-2/3 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/3"></div>
                  </div>
                ))}
              </div>
            ) : getRecentRuns().length > 0 ? (
              <div className="space-y-4">
                {getRecentRuns().map((run) => (
                  <div
                    key={run._id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {getStatusIcon(run.status)}
                      <div>
                        <h3 className="font-medium text-foreground">
                          {run.pipeline?.name || 'Unknown Pipeline'}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(run.createdAt), {
                            addSuffix: true
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={run.status} />
                      {run.duration && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {Math.round(run.duration / 1000)}s
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No pipeline runs yet</p>
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/pipelines/new"
              className="flex items-center p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
            >
              <Plus className="h-8 w-8 text-primary mr-3" />
              <div>
                <h3 className="font-medium text-foreground">Create Pipeline</h3>
                <p className="text-sm text-muted-foreground">
                  Set up a new pipeline
                </p>
              </div>
            </Link>

            <Link
              to="/integrations"
              className="flex items-center p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
            >
              <GitBranch className="h-8 w-8 text-primary mr-3" />
              <div>
                <h3 className="font-medium text-foreground">Integrations</h3>
                <p className="text-sm text-muted-foreground">
                  Connect your tools
                </p>
              </div>
            </Link>

            <Link
              to="/users"
              className="flex items-center p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
            >
              <Users className="h-8 w-8 text-primary mr-3" />
              <div>
                <h3 className="font-medium text-foreground">Team</h3>
                <p className="text-sm text-muted-foreground">
                  Manage team members
                </p>
              </div>
            </Link>

            <Link
              to="/analytics"
              className="flex items-center p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
            >
              <TrendingUp className="h-8 w-8 text-primary mr-3" />
              <div>
                <h3 className="font-medium text-foreground">Analytics</h3>
                <p className="text-sm text-muted-foreground">
                  View performance metrics
                </p>
              </div>
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

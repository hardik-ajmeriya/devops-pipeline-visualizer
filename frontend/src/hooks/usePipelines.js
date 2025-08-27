import { useQuery, useMutation, useQueryClient } from 'react-query'
import api from '../utils/api'
import toast from 'react-hot-toast'

// Query keys
export const PIPELINE_KEYS = {
  all: ['pipelines'],
  lists: () => [...PIPELINE_KEYS.all, 'list'],
  list: (filters) => [...PIPELINE_KEYS.lists(), filters],
  details: () => [...PIPELINE_KEYS.all, 'detail'],
  detail: (id) => [...PIPELINE_KEYS.details(), id],
  runs: (id) => [...PIPELINE_KEYS.detail(id), 'runs'],
  stats: (id) => [...PIPELINE_KEYS.detail(id), 'stats'],
}

// Get all pipelines
export function usePipelines(filters = {}) {
  return useQuery(
    PIPELINE_KEYS.list(filters),
    async () => {
      const params = new URLSearchParams()
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value)
        }
      })
      
      const response = await api.get(`/pipelines?${params.toString()}`)
      return response.data
    },
    {
      keepPreviousData: true,
      staleTime: 30000, // 30 seconds
    }
  )
}

// Get single pipeline
export function usePipeline(id) {
  return useQuery(
    PIPELINE_KEYS.detail(id),
    async () => {
      const response = await api.get(`/pipelines/${id}`)
      return response.data
    },
    {
      enabled: !!id,
      staleTime: 30000,
    }
  )
}

// Get pipeline runs
export function usePipelineRuns(id, filters = {}) {
  return useQuery(
    [...PIPELINE_KEYS.runs(id), filters],
    async () => {
      const params = new URLSearchParams()
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value)
        }
      })
      
      const response = await api.get(`/pipelines/${id}/runs?${params.toString()}`)
      return response.data
    },
    {
      enabled: !!id,
      keepPreviousData: true,
      staleTime: 15000, // 15 seconds
    }
  )
}

// Get pipeline statistics
export function usePipelineStats(id, days = 30) {
  return useQuery(
    [...PIPELINE_KEYS.stats(id), { days }],
    async () => {
      const response = await api.get(`/pipelines/${id}/stats?days=${days}`)
      return response.data
    },
    {
      enabled: !!id,
      staleTime: 60000, // 1 minute
    }
  )
}

// Create pipeline mutation
export function useCreatePipeline() {
  const queryClient = useQueryClient()
  
  return useMutation(
    async (pipelineData) => {
      const response = await api.post('/pipelines', pipelineData)
      return response.data
    },
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries(PIPELINE_KEYS.lists())
        toast.success('Pipeline created successfully')
        return data
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to create pipeline')
      }
    }
  )
}

// Update pipeline mutation
export function useUpdatePipeline(id) {
  const queryClient = useQueryClient()
  
  return useMutation(
    async (pipelineData) => {
      const response = await api.put(`/pipelines/${id}`, pipelineData)
      return response.data
    },
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries(PIPELINE_KEYS.detail(id))
        queryClient.invalidateQueries(PIPELINE_KEYS.lists())
        toast.success('Pipeline updated successfully')
        return data
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to update pipeline')
      }
    }
  )
}

// Delete pipeline mutation
export function useDeletePipeline() {
  const queryClient = useQueryClient()
  
  return useMutation(
    async (id) => {
      const response = await api.delete(`/pipelines/${id}`)
      return response.data
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(PIPELINE_KEYS.lists())
        toast.success('Pipeline deleted successfully')
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to delete pipeline')
      }
    }
  )
}

// Trigger pipeline run mutation
export function useTriggerPipeline(id) {
  const queryClient = useQueryClient()
  
  return useMutation(
    async (triggerData = {}) => {
      const response = await api.post(`/pipelines/${id}/trigger`, triggerData)
      return response.data
    },
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries(PIPELINE_KEYS.runs(id))
        queryClient.invalidateQueries(PIPELINE_KEYS.detail(id))
        toast.success(`Pipeline run triggered: ${data.run.runId}`)
        return data
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to trigger pipeline')
      }
    }
  )
}

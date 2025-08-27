import { cn, getStatusColor, getStatusIcon } from '../../utils/helpers'

export function StatusBadge({ 
  status, 
  children, 
  showIcon = true, 
  className = '',
  variant = 'default'
}) {
  const statusText = children || status
  const icon = showIcon ? getStatusIcon(status) : null
  
  const baseClasses = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border'
  const variantClasses = variant === 'outline' 
    ? 'bg-transparent border-current' 
    : getStatusColor(status)

  return (
    <span className={cn(baseClasses, variantClasses, className)}>
      {icon && <span className="mr-1">{icon}</span>}
      {statusText}
    </span>
  )
}

export function StatusDot({ status, className = '' }) {
  const baseClasses = 'inline-block w-2 h-2 rounded-full'
  
  const colorClasses = {
    success: 'bg-success-500',
    failed: 'bg-error-500',
    error: 'bg-error-500',
    running: 'bg-primary-500 animate-pulse',
    pending: 'bg-warning-500',
    cancelled: 'bg-gray-500',
    unknown: 'bg-gray-400',
  }

  return (
    <span 
      className={cn(baseClasses, colorClasses[status] || colorClasses.unknown, className)}
      title={status}
    />
  )
}

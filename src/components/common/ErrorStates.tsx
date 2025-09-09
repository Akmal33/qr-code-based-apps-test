import React from 'react'
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline'

interface ErrorMessageProps {
  title?: string
  message: string
  onRetry?: () => void
  showRetry?: boolean
  className?: string
}

/**
 * Reusable error message component
 */
export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  title = 'Error',
  message,
  onRetry,
  showRetry = true,
  className = '',
}) => {
  return (
    <div className={`bg-white rounded-lg shadow-soft p-6 text-center ${className}`}>
      <ExclamationTriangleIcon className="h-12 w-12 text-error-500 mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-neutral-900 mb-2">{title}</h3>
      <p className="text-neutral-600 mb-4">{message}</p>
      {showRetry && onRetry && (
        <button onClick={onRetry} className="btn-primary">
          Try Again
        </button>
      )}
    </div>
  )
}

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

/**
 * Loading spinner component
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  }

  return (
    <div className={`spinner ${sizeClasses[size]} ${className}`} />
  )
}

interface LoadingStateProps {
  message?: string
  className?: string
}

/**
 * Full loading state component
 */
export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading...',
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 ${className}`}>
      <LoadingSpinner size="lg" className="mb-4" />
      <p className="text-neutral-600">{message}</p>
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description: string
  action?: {
    label: string
    onClick: () => void
  }
  icon?: React.ReactNode
  className?: string
}

/**
 * Empty state component
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  action,
  icon,
  className = '',
}) => {
  return (
    <div className={`text-center p-8 ${className}`}>
      {icon && <div className="mb-4">{icon}</div>}
      <h3 className="text-lg font-semibold text-neutral-900 mb-2">{title}</h3>
      <p className="text-neutral-600 mb-4">{description}</p>
      {action && (
        <button onClick={action.onClick} className="btn-primary">
          {action.label}
        </button>
      )}
    </div>
  )
}

interface NotFoundProps {
  title?: string
  description?: string
  backLabel?: string
  onBack?: () => void
}

/**
 * Not found component
 */
export const NotFound: React.FC<NotFoundProps> = ({
  title = 'Not Found',
  description = "The item you're looking for doesn't exist.",
  backLabel = 'Go Back',
  onBack,
}) => {
  const handleBack = () => {
    if (onBack) {
      onBack()
    } else {
      window.history.back()
    }
  }

  return (
    <div className="text-center p-8">
      <div className="text-6xl mb-4">🔍</div>
      <h3 className="text-lg font-semibold text-neutral-900 mb-2">{title}</h3>
      <p className="text-neutral-600 mb-4">{description}</p>
      <button onClick={handleBack} className="btn-secondary">
        {backLabel}
      </button>
    </div>
  )
}

interface OfflineNoticeProps {
  className?: string
}

/**
 * Offline notice component
 */
export const OfflineNotice: React.FC<OfflineNoticeProps> = ({ className = '' }) => {
  const [isOffline, setIsOffline] = React.useState(!navigator.onLine)

  React.useEffect(() => {
    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  if (!isOffline) return null

  return (
    <div className={`bg-warning-100 border border-warning-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-center">
        <ExclamationTriangleIcon className="h-5 w-5 text-warning-600 mr-2" />
        <p className="text-warning-800 font-medium">
          No internet connection. Some features may not be available.
        </p>
      </div>
    </div>
  )
}
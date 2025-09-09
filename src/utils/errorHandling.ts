import React from 'react'
import toast from 'react-hot-toast'

/**
 * Error handling utilities
 */

export interface ApiError {
  message: string
  code?: string
  status?: number
  details?: any
}

/**
 * Parse error object and return a user-friendly message
 */
export const parseError = (error: any): ApiError => {
  // Supabase errors
  if (error?.message) {
    return {
      message: error.message,
      code: error.code,
      status: error.status,
      details: error.details,
    }
  }

  // Network errors
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return {
      message: 'Network error. Please check your connection and try again.',
      code: 'NETWORK_ERROR',
    }
  }

  // Response errors
  if (error instanceof Response) {
    return {
      message: `Request failed with status ${error.status}`,
      status: error.status,
      code: 'HTTP_ERROR',
    }
  }

  // Generic error
  if (error instanceof Error) {
    return {
      message: error.message,
      code: 'GENERIC_ERROR',
    }
  }

  // Unknown error
  return {
    message: 'An unexpected error occurred',
    code: 'UNKNOWN_ERROR',
    details: error,
  }
}

/**
 * Show user-friendly error toast
 */
export const showErrorToast = (error: any, fallbackMessage?: string) => {
  const parsedError = parseError(error)
  const message = fallbackMessage || parsedError.message
  
  toast.error(message, {
    duration: 5000,
    position: 'top-center',
  })
}

/**
 * Log error to console and external service (if configured)
 */
export const logError = (error: any, context?: string) => {
  const parsedError = parseError(error)
  
  console.error('Error logged:', {
    ...parsedError,
    context,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    url: window.location.href,
  })

  // Here you could send to an error tracking service like Sentry
  // Sentry.captureException(error, { tags: { context } })
}

/**
 * Handle async operation with error handling
 */
export const withErrorHandling = async <T>(
  operation: () => Promise<T>,
  options?: {
    showToast?: boolean
    toastMessage?: string
    logError?: boolean
    context?: string
  }
): Promise<T | null> => {
  const {
    showToast = true,
    toastMessage,
    logError: shouldLog = true,
    context,
  } = options || {}

  try {
    return await operation()
  } catch (error) {
    if (shouldLog) {
      logError(error, context)
    }

    if (showToast) {
      showErrorToast(error, toastMessage)
    }

    return null
  }
}

/**
 * Retry failed operation with exponential backoff
 */
export const retryOperation = async <T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> => {
  let lastError: any

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error
      
      if (attempt === maxRetries) {
        throw error
      }

      // Exponential backoff
      const delay = baseDelay * Math.pow(2, attempt)
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }

  throw lastError
}

/**
 * Check if error is a network error
 */
export const isNetworkError = (error: any): boolean => {
  return (
    error instanceof TypeError &&
    (error.message.includes('fetch') ||
      error.message.includes('network') ||
      error.message.includes('offline'))
  )
}

/**
 * Check if error is a rate limit error
 */
export const isRateLimitError = (error: any): boolean => {
  const parsedError = parseError(error)
  return parsedError.status === 429 || parsedError.code === 'RATE_LIMIT_EXCEEDED'
}

/**
 * Check if error is an authentication error
 */
export const isAuthError = (error: any): boolean => {
  const parsedError = parseError(error)
  return parsedError.status === 401 || parsedError.code === 'UNAUTHORIZED'
}

/**
 * Check if error is a validation error
 */
export const isValidationError = (error: any): boolean => {
  const parsedError = parseError(error)
  return parsedError.status === 400 || parsedError.code === 'VALIDATION_ERROR'
}

/**
 * Format validation errors for display
 */
export const formatValidationErrors = (error: any): string[] => {
  const parsedError = parseError(error)
  
  if (parsedError.details && Array.isArray(parsedError.details)) {
    return parsedError.details.map((detail: any) => detail.message || detail)
  }

  if (parsedError.details && typeof parsedError.details === 'object') {
    return Object.values(parsedError.details).flat() as string[]
  }

  return [parsedError.message]
}

/**
 * Error boundary fallback props
 */
export interface ErrorFallbackProps {
  error: Error
  resetErrorBoundary: () => void
}

/**
 * Default error fallback component
 */
export const ErrorFallback: React.FC<ErrorFallbackProps> = ({ 
  error, 
  resetErrorBoundary 
}) => {
  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-soft p-8 text-center">
        <div className="text-6xl mb-4">💥</div>
        <h1 className="text-2xl font-bold text-neutral-900 mb-2">
          Something went wrong
        </h1>
        <p className="text-neutral-600 mb-6">
          {parseError(error).message}
        </p>
        <button
          onClick={resetErrorBoundary}
          className="btn-primary w-full"
        >
          Try Again
        </button>
      </div>
    </div>
  )
}
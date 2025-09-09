import React, { Component, ErrorInfo, ReactNode } from 'react'
import { isRouteErrorResponse, useRouteError, Link } from 'react-router-dom'

interface Props {
  children?: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

/**
 * Class-based ErrorBoundary component for catching JavaScript errors
 */
class ErrorBoundaryClass extends Component<Props, State> {
  public state: State = {
    hasError: false,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    
    // You can log to an error reporting service here
    // logErrorToService(error, errorInfo)
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-soft p-8 text-center">
            <div className="text-6xl mb-4">😵</div>
            <h1 className="text-2xl font-bold text-neutral-900 mb-2">
              Oops! Something went wrong
            </h1>
            <p className="text-neutral-600 mb-6">
              We're sorry, but something unexpected happened. Please try refreshing the page or contact support if the problem persists.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => window.location.reload()}
                className="btn-primary w-full"
              >
                Refresh Page
              </button>
              <Link
                to="/admin"
                className="btn-secondary w-full inline-block text-center"
              >
                Go to Admin
              </Link>
            </div>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-6 text-left">
                <summary className="cursor-pointer font-medium text-error-600">
                  Error Details (Development)
                </summary>
                <pre className="mt-2 text-xs text-neutral-600 bg-neutral-100 p-2 rounded overflow-auto">
                  {this.state.error.stack}
                </pre>
              </details>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

/**
 * Route Error Component for React Router errors
 */
export function RouteErrorBoundary() {
  const error = useRouteError()

  if (isRouteErrorResponse(error)) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-soft p-8 text-center">
          <div className="text-6xl mb-4">
            {error.status === 404 ? '🔍' : '⚠️'}
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 mb-2">
            {error.status === 404 ? 'Page Not Found' : `Error ${error.status}`}
          </h1>
          <p className="text-neutral-600 mb-6">
            {error.status === 404
              ? "The page you're looking for doesn't exist."
              : error.statusText || 'An error occurred while loading this page.'}
          </p>
          <div className="space-y-3">
            <button
              onClick={() => window.history.back()}
              className="btn-secondary w-full"
            >
              Go Back
            </button>
            <Link
              to="/admin"
              className="btn-primary w-full inline-block text-center"
            >
              Go to Admin
            </Link>
          </div>
          {process.env.NODE_ENV === 'development' && (
            <details className="mt-6 text-left">
              <summary className="cursor-pointer font-medium text-error-600">
                Error Details (Development)
              </summary>
              <pre className="mt-2 text-xs text-neutral-600 bg-neutral-100 p-2 rounded overflow-auto">
                {JSON.stringify(error, null, 2)}
              </pre>
            </details>
          )}
        </div>
      </div>
    )
  }

  // Generic error fallback
  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-soft p-8 text-center">
        <div className="text-6xl mb-4">💥</div>
        <h1 className="text-2xl font-bold text-neutral-900 mb-2">
          Unexpected Error
        </h1>
        <p className="text-neutral-600 mb-6">
          Something went wrong. Please try again later.
        </p>
        <div className="space-y-3">
          <button
            onClick={() => window.location.reload()}
            className="btn-primary w-full"
          >
            Reload Page
          </button>
          <Link
            to="/admin"
            className="btn-secondary w-full inline-block text-center"
          >
            Go to Admin
          </Link>
        </div>
      </div>
    </div>
  )
}

// Export the class component as the default ErrorBoundary
export default ErrorBoundaryClass
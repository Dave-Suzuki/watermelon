import React, { Component, ErrorInfo, ReactNode } from 'react';
import { announceToScreenReader } from '../../utils/accessibility';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  isolate?: boolean; // Whether to isolate this boundary from parent boundaries
  resetKeys?: Array<string | number>; // Keys that trigger reset when changed
  resetOnPropsChange?: boolean;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
  retryCount: number;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
      retryCount: 0
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    const errorId = `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    return {
      hasError: true,
      error,
      errorInfo: null,
      errorId
    };
  }

  componentDidUpdate(prevProps: Props) {
    const { resetKeys, resetOnPropsChange } = this.props;
    const { hasError } = this.state;

    if (hasError && prevProps.resetKeys !== resetKeys) {
      if (resetKeys && resetKeys.some((key, idx) => prevProps.resetKeys?.[idx] !== key)) {
        this.resetErrorBoundary();
      }
    }

    if (hasError && resetOnPropsChange && prevProps.children !== this.props.children) {
      this.resetErrorBoundary();
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState(prevState => ({
      error,
      errorInfo,
      retryCount: prevState.retryCount
    }));

    // Announce error to screen readers
    announceToScreenReader(
      `An error occurred: ${this.getErrorMessage(error)}. Please try again or reload the page.`,
      'assertive'
    );

    // Call optional error handler
    this.props.onError?.(error, errorInfo);

    // Log to error reporting service in production
    if (process.env.NODE_ENV === 'production') {
      this.logErrorToService(error, errorInfo);
    }
  }

  private logErrorToService(error: Error, errorInfo: ErrorInfo) {
    // In a real app, this would send to an error reporting service
    console.error('Production error logged:', {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    });
  }

  private resetErrorBoundary = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
      retryCount: 0
    });
  };

  private handleRetry = () => {
    this.setState(prevState => ({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
      retryCount: prevState.retryCount + 1
    }));

    announceToScreenReader('Retrying...', 'polite');
  };

  private handleReload = () => {
    announceToScreenReader('Reloading page...', 'polite');
    window.location.reload();
  };

  private getErrorMessage = (error: Error): string => {
    // Provide user-friendly error messages
    if (error.message.includes('ChunkLoadError') || error.message.includes('Loading chunk')) {
      return 'Failed to load application resources. Please check your internet connection.';
    }
    
    if (error.message.includes('Network Error') || error.message.includes('fetch')) {
      return 'Network connection error. Please check your internet connection.';
    }

    if (error.message.includes('Permission') || error.message.includes('NotAllowed')) {
      return 'Permission denied. Please check your browser settings.';
    }

    if (error.message.includes('Camera') || error.message.includes('getUserMedia')) {
      return 'Camera access error. Please check your camera permissions.';
    }

    if (error.message.includes('Microphone') || error.message.includes('audio')) {
      return 'Microphone access error. Please check your microphone permissions.';
    }

    // Generic fallback
    return 'An unexpected error occurred';
  };

  private getErrorSeverity = (error: Error): 'low' | 'medium' | 'high' => {
    if (error.message.includes('ChunkLoadError') || error.message.includes('Network')) {
      return 'medium';
    }
    
    if (error.message.includes('Permission') || error.message.includes('Camera') || error.message.includes('Microphone')) {
      return 'low';
    }

    return 'high';
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      const errorMessage = this.getErrorMessage(this.state.error!);
      const severity = this.getErrorSeverity(this.state.error!);
      const maxRetries = 3;
      const canRetry = this.state.retryCount < maxRetries;

      return (
        <div 
          className="min-h-screen bg-gray-50 flex items-center justify-center p-4"
          role="alert"
          aria-live="assertive"
          aria-labelledby={`error-title-${this.state.errorId}`}
          aria-describedby={`error-description-${this.state.errorId}`}
        >
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
            <div className="text-center">
              <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                severity === 'high' ? 'bg-red-100' : severity === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'
              }`}>
                <svg 
                  className={`w-8 h-8 ${
                    severity === 'high' ? 'text-red-600' : severity === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                  }`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              
              <h1 
                id={`error-title-${this.state.errorId}`}
                className="text-xl font-bold text-gray-900 mb-2"
              >
                {severity === 'low' ? 'Permission Required' : 'Something went wrong'}
              </h1>
              
              <p 
                id={`error-description-${this.state.errorId}`}
                className="text-gray-600 mb-6"
              >
                {errorMessage}
                {severity !== 'high' && ' Your data is safe.'}
              </p>

              <div className="space-y-3">
                {canRetry && (
                  <button
                    onClick={this.handleRetry}
                    className={`w-full py-2 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      severity === 'high' 
                        ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500 text-white' 
                        : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 text-white'
                    }`}
                    aria-describedby={this.state.retryCount > 0 ? `retry-count-${this.state.errorId}` : undefined}
                  >
                    Try Again
                    {this.state.retryCount > 0 && ` (${this.state.retryCount}/${maxRetries})`}
                  </button>
                )}
                
                <button
                  onClick={this.handleReload}
                  className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Reload Page
                </button>

                {!canRetry && (
                  <p 
                    id={`retry-count-${this.state.errorId}`}
                    className="text-sm text-gray-500"
                  >
                    Maximum retry attempts reached. Please reload the page.
                  </p>
                )}
              </div>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mt-6 text-left">
                  <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
                    Error Details (Development)
                  </summary>
                  <div className="mt-2 p-3 bg-gray-100 rounded text-xs font-mono text-gray-800 overflow-auto max-h-40">
                    <div className="mb-2">
                      <strong>Error:</strong> {this.state.error.message}
                    </div>
                    {this.state.error.stack && (
                      <div className="mb-2">
                        <strong>Stack:</strong>
                        <pre className="whitespace-pre-wrap">{this.state.error.stack}</pre>
                      </div>
                    )}
                    {this.state.errorInfo?.componentStack && (
                      <div>
                        <strong>Component Stack:</strong>
                        <pre className="whitespace-pre-wrap">{this.state.errorInfo.componentStack}</pre>
                      </div>
                    )}
                  </div>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Hook version for functional components
export const useErrorHandler = () => {
  const handleError = (error: Error, errorInfo?: ErrorInfo) => {
    console.error('Error caught by useErrorHandler:', error, errorInfo);
    
    if (process.env.NODE_ENV === 'production') {
      // Log to error reporting service
      console.error('Production error logged:', {
        message: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href
      });
    }
  };

  return { handleError };
};
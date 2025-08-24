// Comprehensive error handling service for the Watermelon Picker app

import { announceToScreenReader } from '../utils/accessibility';

export interface AppError {
  id: string;
  type: 'network' | 'permission' | 'hardware' | 'validation' | 'storage' | 'unknown';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  userMessage: string;
  recoverable: boolean;
  timestamp: Date;
  context?: Record<string, any>;
  stack?: string;
}

export interface ErrorHandlingOptions {
  announceToScreenReader?: boolean;
  logToConsole?: boolean;
  reportToService?: boolean;
  showNotification?: boolean;
}

class ErrorHandlingService {
  private errors: AppError[] = [];
  private errorListeners: ((error: AppError) => void)[] = [];
  private maxStoredErrors = 50;

  /**
   * Handle and process an error
   */
  handleError(
    error: Error | AppError,
    context?: Record<string, any>,
    options: ErrorHandlingOptions = {}
  ): AppError {
    const appError = this.normalizeError(error, context);
    
    // Store error
    this.storeError(appError);

    // Apply default options
    const finalOptions = {
      announceToScreenReader: true,
      logToConsole: true,
      reportToService: process.env.NODE_ENV === 'production',
      showNotification: appError.severity !== 'low',
      ...options
    };

    // Handle error based on options
    if (finalOptions.logToConsole) {
      this.logError(appError);
    }

    if (finalOptions.announceToScreenReader) {
      this.announceError(appError);
    }

    if (finalOptions.reportToService) {
      this.reportError(appError);
    }

    // Notify listeners
    this.notifyListeners(appError);

    return appError;
  }

  /**
   * Handle media API errors (camera, microphone)
   */
  handleMediaError(error: any, mediaType: 'camera' | 'microphone'): AppError {
    const context = { mediaType, errorName: error.name };
    
    if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
      return this.handleError({
        name: 'PermissionError',
        message: `${mediaType} permission denied`,
        stack: error.stack
      } as Error, context);
    }

    if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
      return this.handleError({
        name: 'HardwareError',
        message: `No ${mediaType} device found`,
        stack: error.stack
      } as Error, context);
    }

    if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
      return this.handleError({
        name: 'HardwareError',
        message: `${mediaType} device is busy or unavailable`,
        stack: error.stack
      } as Error, context);
    }

    return this.handleError(error, context);
  }

  /**
   * Handle network errors
   */
  handleNetworkError(error: any, url?: string): AppError {
    const context = { url, status: error.status };
    
    if (!navigator.onLine) {
      return this.handleError({
        name: 'NetworkError',
        message: 'No internet connection',
        stack: error.stack
      } as Error, context);
    }

    if (error.status >= 500) {
      return this.handleError({
        name: 'ServerError',
        message: 'Server error occurred',
        stack: error.stack
      } as Error, context);
    }

    if (error.status === 404) {
      return this.handleError({
        name: 'NotFoundError',
        message: 'Resource not found',
        stack: error.stack
      } as Error, context);
    }

    return this.handleError(error, context);
  }

  /**
   * Handle storage errors
   */
  handleStorageError(error: any, operation: string): AppError {
    const context = { operation, storageType: 'IndexedDB' };
    
    if (error.name === 'QuotaExceededError') {
      return this.handleError({
        name: 'StorageError',
        message: 'Storage quota exceeded',
        stack: error.stack
      } as Error, context);
    }

    if (error.name === 'InvalidStateError') {
      return this.handleError({
        name: 'StorageError',
        message: 'Storage is in invalid state',
        stack: error.stack
      } as Error, context);
    }

    return this.handleError(error, context);
  }

  /**
   * Get recent errors
   */
  getRecentErrors(limit: number = 10): AppError[] {
    return this.errors.slice(-limit);
  }

  /**
   * Get errors by type
   */
  getErrorsByType(type: AppError['type']): AppError[] {
    return this.errors.filter(error => error.type === type);
  }

  /**
   * Clear stored errors
   */
  clearErrors(): void {
    this.errors = [];
  }

  /**
   * Add error listener
   */
  addErrorListener(listener: (error: AppError) => void): () => void {
    this.errorListeners.push(listener);
    return () => {
      const index = this.errorListeners.indexOf(listener);
      if (index > -1) {
        this.errorListeners.splice(index, 1);
      }
    };
  }

  /**
   * Create a recovery suggestion based on error type
   */
  getRecoverySuggestion(error: AppError): string {
    switch (error.type) {
      case 'permission':
        return 'Please check your browser settings and grant the required permissions.';
      
      case 'network':
        return 'Please check your internet connection and try again.';
      
      case 'hardware':
        if (error.context?.mediaType === 'camera') {
          return 'Please ensure your camera is connected and not being used by another application.';
        }
        if (error.context?.mediaType === 'microphone') {
          return 'Please ensure your microphone is connected and not being used by another application.';
        }
        return 'Please check your device hardware and try again.';
      
      case 'storage':
        return 'Please free up some storage space or clear your browser data.';
      
      case 'validation':
        return 'Please check your input and try again.';
      
      default:
        return 'Please try refreshing the page or contact support if the problem persists.';
    }
  }

  private normalizeError(error: Error | AppError, context?: Record<string, any>): AppError {
    if ('id' in error && 'type' in error) {
      // Already an AppError
      return error as AppError;
    }

    const originalError = error as Error;
    const errorType = this.classifyError(originalError);
    const severity = this.determineSeverity(originalError, errorType);

    return {
      id: this.generateErrorId(),
      type: errorType,
      severity,
      message: originalError.message,
      userMessage: this.generateUserMessage(originalError, errorType),
      recoverable: this.isRecoverable(originalError, errorType),
      timestamp: new Date(),
      context,
      stack: originalError.stack
    };
  }

  private classifyError(error: Error): AppError['type'] {
    const message = error.message.toLowerCase();
    const name = error.name.toLowerCase();

    if (name.includes('permission') || name.includes('notallowed') || message.includes('permission')) {
      return 'permission';
    }

    if (name.includes('network') || name.includes('server') || message.includes('network') || message.includes('fetch') || message.includes('server')) {
      return 'network';
    }

    if (name.includes('storage') || name.includes('quota') || message.includes('storage')) {
      return 'storage';
    }

    if (name.includes('validation') || message.includes('invalid') || message.includes('required')) {
      return 'validation';
    }

    // Hardware classification should come after network to avoid conflicts
    if (name.includes('hardware') || name.includes('notreadable') || 
        message.includes('camera') || message.includes('microphone') || message.includes('device')) {
      return 'hardware';
    }

    // Special case for NotFoundError - could be network or hardware depending on context
    if (name.includes('notfound')) {
      if (message.includes('resource') || message.includes('url') || message.includes('endpoint')) {
        return 'network';
      }
      return 'hardware';
    }

    return 'unknown';
  }

  private determineSeverity(error: Error, type: AppError['type']): AppError['severity'] {
    if (type === 'permission' || type === 'validation') {
      return 'low';
    }

    if (type === 'network' || type === 'hardware') {
      return 'medium';
    }

    if (type === 'storage') {
      return 'high';
    }

    // Check for critical errors
    if (error.message.includes('ChunkLoadError') || error.message.includes('Script error')) {
      return 'critical';
    }

    return 'medium';
  }

  private generateUserMessage(error: Error, type: AppError['type']): string {
    switch (type) {
      case 'permission':
        if (error.message.includes('camera')) {
          return 'Camera access is required for visual analysis. Please enable camera permissions.';
        }
        if (error.message.includes('microphone')) {
          return 'Microphone access is required for sound analysis. Please enable microphone permissions.';
        }
        return 'Permission is required to use this feature. Please check your browser settings.';

      case 'network':
        if (error.message.includes('No internet connection')) {
          return 'Unable to connect to the internet. Please check your connection and try again.';
        }
        if (error.message.includes('Server error')) {
          return 'Server error occurred. Please try again later.';
        }
        if (error.message.includes('Resource not found')) {
          return 'The requested resource was not found.';
        }
        return 'Unable to connect to the internet. Please check your connection and try again.';

      case 'hardware':
        if (error.message.includes('camera')) {
          return 'Camera is not available. Please check your camera connection.';
        }
        if (error.message.includes('microphone')) {
          return 'Microphone is not available. Please check your microphone connection.';
        }
        return 'Hardware device is not available. Please check your device connections.';

      case 'storage':
        return 'Unable to save data. Please free up storage space and try again.';

      case 'validation':
        return 'Please check your input and try again.';

      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }

  private isRecoverable(error: Error, type: AppError['type']): boolean {
    if (type === 'hardware' && error.message.includes('NotFoundError')) {
      return false; // No hardware available
    }

    if (type === 'network' && !navigator.onLine) {
      return true; // Can recover when connection is restored
    }

    return true; // Most errors are recoverable
  }

  private generateErrorId(): string {
    return `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private storeError(error: AppError): void {
    this.errors.push(error);
    
    // Keep only the most recent errors
    if (this.errors.length > this.maxStoredErrors) {
      this.errors = this.errors.slice(-this.maxStoredErrors);
    }
  }

  private logError(error: AppError): void {
    const logLevel = error.severity === 'critical' ? 'error' : 
                    error.severity === 'high' ? 'error' : 
                    error.severity === 'medium' ? 'warn' : 'info';

    console[logLevel](`[${error.type.toUpperCase()}] ${error.message}`, {
      id: error.id,
      severity: error.severity,
      timestamp: error.timestamp,
      context: error.context,
      stack: error.stack
    });
  }

  private announceError(error: AppError): void {
    if (error.severity === 'low') return; // Don't announce low severity errors

    const priority = error.severity === 'critical' || error.severity === 'high' ? 'assertive' : 'polite';
    announceToScreenReader(error.userMessage, priority);
  }

  private reportError(error: AppError): void {
    // In a real application, this would send to an error reporting service
    console.info('Error reported to service:', {
      id: error.id,
      type: error.type,
      severity: error.severity,
      message: error.message,
      timestamp: error.timestamp,
      userAgent: navigator.userAgent,
      url: window.location.href,
      context: error.context
    });
  }

  private notifyListeners(error: AppError): void {
    this.errorListeners.forEach(listener => {
      try {
        listener(error);
      } catch (err) {
        console.error('Error in error listener:', err);
      }
    });
  }
}

export const errorHandlingService = new ErrorHandlingService();

// React hook for error handling
export const useErrorHandler = () => {
  const handleError = React.useCallback((
    error: Error | AppError,
    context?: Record<string, any>,
    options?: ErrorHandlingOptions
  ) => {
    return errorHandlingService.handleError(error, context, options);
  }, []);

  const handleMediaError = React.useCallback((error: any, mediaType: 'camera' | 'microphone') => {
    return errorHandlingService.handleMediaError(error, mediaType);
  }, []);

  const handleNetworkError = React.useCallback((error: any, url?: string) => {
    return errorHandlingService.handleNetworkError(error, url);
  }, []);

  const handleStorageError = React.useCallback((error: any, operation: string) => {
    return errorHandlingService.handleStorageError(error, operation);
  }, []);

  return {
    handleError,
    handleMediaError,
    handleNetworkError,
    handleStorageError,
    getRecentErrors: errorHandlingService.getRecentErrors.bind(errorHandlingService),
    clearErrors: errorHandlingService.clearErrors.bind(errorHandlingService)
  };
};

// Global error handler for unhandled errors
window.addEventListener('error', (event) => {
  errorHandlingService.handleError(event.error || new Error(event.message), {
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno
  });
});

// Global handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  errorHandlingService.handleError(
    event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
    { type: 'unhandledPromiseRejection' }
  );
});

import React from 'react';
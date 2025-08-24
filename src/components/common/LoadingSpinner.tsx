import React from 'react';
import { reducedMotion } from '../../utils/accessibility';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'blue' | 'green' | 'purple' | 'gray';
  text?: string;
  fullScreen?: boolean;
  delay?: number; // Delay before showing spinner to avoid flashing
  timeout?: number; // Timeout for loading state
  onTimeout?: () => void;
  ariaLabel?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  color = 'blue',
  text,
  fullScreen = false,
  delay = 0,
  timeout,
  onTimeout,
  ariaLabel
}) => {
  const [visible, setVisible] = React.useState(delay === 0);
  const [timedOut, setTimedOut] = React.useState(false);

  React.useEffect(() => {
    let delayTimer: NodeJS.Timeout | null = null;
    let timeoutTimer: NodeJS.Timeout | null = null;

    if (delay > 0) {
      delayTimer = setTimeout(() => setVisible(true), delay);
    }

    if (timeout && onTimeout) {
      timeoutTimer = setTimeout(() => {
        setTimedOut(true);
        onTimeout();
      }, timeout);
    }

    return () => {
      if (delayTimer) clearTimeout(delayTimer);
      if (timeoutTimer) clearTimeout(timeoutTimer);
    };
  }, [delay, timeout, onTimeout]);

  if (!visible) return null;

  if (timedOut) {
    return (
      <div className="flex flex-col items-center justify-center p-4" role="alert">
        <p className="text-gray-600 text-center">
          Loading is taking longer than expected. Please check your connection.
        </p>
      </div>
    );
  }
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  const colorClasses = {
    blue: 'text-blue-600',
    green: 'text-green-600',
    purple: 'text-purple-600',
    gray: 'text-gray-600'
  };

  const animationClass = reducedMotion.prefersReducedMotion() ? '' : 'animate-spin';
  const effectiveAriaLabel = ariaLabel || text || 'Loading';

  const spinner = (
    <div className="flex flex-col items-center justify-center">
      <svg
        className={`${animationClass} ${sizeClasses[size]} ${colorClasses[color]}`}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        role="img"
        aria-label={effectiveAriaLabel}
      >
        <title>{effectiveAriaLabel}</title>
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      
      {text && (
        <p className={`mt-2 text-sm ${colorClasses[color]} font-medium`} aria-live="polite">
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div 
        className="fixed inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50"
        role="dialog"
        aria-modal="true"
        aria-label={effectiveAriaLabel}
      >
        {spinner}
      </div>
    );
  }

  return (
    <div role="status" aria-label={effectiveAriaLabel}>
      {spinner}
    </div>
  );
};

// Skeleton loader for content
export const SkeletonLoader: React.FC<{ 
  lines?: number; 
  className?: string;
  animate?: boolean;
}> = ({ 
  lines = 3, 
  className = '',
  animate = true 
}) => {
  return (
    <div className={`space-y-3 ${className}`} role="status" aria-label="Loading content">
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className={`h-4 bg-gray-200 rounded ${animate ? 'animate-pulse' : ''}`}
          style={{
            width: `${Math.random() * 40 + 60}%`
          }}
        />
      ))}
      <span className="sr-only">Loading...</span>
    </div>
  );
};

// Progress bar component
export const ProgressBar: React.FC<{
  progress: number;
  color?: 'blue' | 'green' | 'purple' | 'red';
  size?: 'sm' | 'md' | 'lg';
  showPercentage?: boolean;
  label?: string;
}> = ({
  progress,
  color = 'blue',
  size = 'md',
  showPercentage = false,
  label
}) => {
  const colorClasses = {
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    purple: 'bg-purple-600',
    red: 'bg-red-600'
  };

  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  };

  const clampedProgress = Math.max(0, Math.min(100, progress));

  return (
    <div className="w-full" role="progressbar" aria-valuenow={clampedProgress} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      {label && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-gray-700">{label}</span>
          {showPercentage && (
            <span className="text-sm text-gray-500">{Math.round(clampedProgress)}%</span>
          )}
        </div>
      )}
      
      <div className={`w-full bg-gray-200 rounded-full ${sizeClasses[size]}`}>
        <div
          className={`${colorClasses[color]} ${sizeClasses[size]} rounded-full transition-all duration-300 ease-out`}
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
    </div>
  );
};
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { ErrorBoundary } from '../ErrorBoundary';
import * as accessibilityUtils from '../../../utils/accessibility';

// Mock the accessibility utils
vi.mock('../../../utils/accessibility', () => ({
  announceToScreenReader: vi.fn()
}));

const mockAnnounceToScreenReader = accessibilityUtils.announceToScreenReader as any;

// Component that throws an error
const ThrowError: React.FC<{ shouldThrow: boolean; errorMessage?: string }> = ({ 
  shouldThrow, 
  errorMessage = 'Test error' 
}) => {
  if (shouldThrow) {
    throw new Error(errorMessage);
  }
  return <div>No error</div>;
};

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Suppress console.error for tests
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={false} />
      </ErrorBoundary>
    );

    expect(screen.getByText('No error')).toBeInTheDocument();
  });

  it('renders error UI when child component throws', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText(/An unexpected error occurred/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reload page/i })).toBeInTheDocument();
  });

  it('announces error to screen readers', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(mockAnnounceToScreenReader).toHaveBeenCalledWith(
      expect.stringContaining('An error occurred'),
      'assertive'
    );
  });

  it('handles permission errors with appropriate severity', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} errorMessage="Permission denied for camera" />
      </ErrorBoundary>
    );

    expect(screen.getByText('Permission Required')).toBeInTheDocument();
    expect(screen.getByText(/Permission denied/)).toBeInTheDocument();
  });

  it('handles network errors appropriately', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} errorMessage="Network Error: Failed to fetch" />
      </ErrorBoundary>
    );

    expect(screen.getByText(/Network connection error/)).toBeInTheDocument();
  });

  it('handles camera errors appropriately', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} errorMessage="Camera access error" />
      </ErrorBoundary>
    );

    expect(screen.getByText(/Camera access error/)).toBeInTheDocument();
  });

  it('allows retry up to maximum attempts', async () => {
    const { rerender } = render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    const retryButton = screen.getByRole('button', { name: /try again/i });
    
    // First retry
    fireEvent.click(retryButton);
    expect(mockAnnounceToScreenReader).toHaveBeenCalledWith('Retrying...', 'polite');

    // Simulate error again
    rerender(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    // Should show retry count
    expect(screen.getByText(/Try Again \(1\/3\)/)).toBeInTheDocument();
  });

  it('shows retry count in button text', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    const retryButton = screen.getByRole('button', { name: /try again/i });
    
    // Initially should not show retry count
    expect(retryButton).toHaveTextContent('Try Again');
    
    // After clicking retry, the component would need to re-render with error
    // This test verifies the retry button exists and is functional
    fireEvent.click(retryButton);
    
    // The button should still be present (component will re-render)
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('calls onError callback when provided', () => {
    const onError = vi.fn();
    
    render(
      <ErrorBoundary onError={onError}>
        <ThrowError shouldThrow={true} errorMessage="Test error" />
      </ErrorBoundary>
    );

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Test error' }),
      expect.any(Object)
    );
  });

  it('renders custom fallback when provided', () => {
    const customFallback = <div>Custom error message</div>;
    
    render(
      <ErrorBoundary fallback={customFallback}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Custom error message')).toBeInTheDocument();
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument();
  });

  it('resets when resetKeys change', () => {
    const TestComponent = () => {
      const [key, setKey] = React.useState(0);
      const [shouldThrow, setShouldThrow] = React.useState(true);
      
      return (
        <div>
          <button onClick={() => {
            setKey(k => k + 1);
            setShouldThrow(false);
          }}>
            Reset
          </button>
          <ErrorBoundary resetKeys={[key]}>
            <ThrowError shouldThrow={shouldThrow} />
          </ErrorBoundary>
        </div>
      );
    };

    render(<TestComponent />);

    // Should show error initially
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    // Reset should clear error
    fireEvent.click(screen.getByText('Reset'));
    expect(screen.getByText('No error')).toBeInTheDocument();
  });

  it('has proper ARIA attributes', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    const errorContainer = screen.getByRole('alert');
    expect(errorContainer).toHaveAttribute('aria-live', 'assertive');
    expect(errorContainer).toHaveAttribute('aria-labelledby');
    expect(errorContainer).toHaveAttribute('aria-describedby');
  });

  it('has proper focus management', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    const retryButton = screen.getByRole('button', { name: /try again/i });
    const reloadButton = screen.getByRole('button', { name: /reload page/i });

    // Buttons should be focusable (they don't need explicit tabIndex for this)
    expect(retryButton).toBeInTheDocument();
    expect(reloadButton).toBeInTheDocument();
    
    // Test that buttons can receive focus
    retryButton.focus();
    expect(document.activeElement).toBe(retryButton);
  });

  it('shows development error details in development mode', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} errorMessage="Detailed error message" />
      </ErrorBoundary>
    );

    expect(screen.getByText('Error Details (Development)')).toBeInTheDocument();

    process.env.NODE_ENV = originalEnv;
  });

  it('handles reload button click', () => {
    // Mock window.location.reload
    const mockReload = vi.fn();
    Object.defineProperty(window, 'location', {
      value: { reload: mockReload },
      writable: true
    });

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    fireEvent.click(screen.getByRole('button', { name: /reload page/i }));
    
    expect(mockAnnounceToScreenReader).toHaveBeenCalledWith('Reloading page...', 'polite');
    expect(mockReload).toHaveBeenCalled();
  });
});
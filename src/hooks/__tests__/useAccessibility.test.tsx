import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { 
  useAccessibility, 
  useLiveRegion, 
  useSkipLinks, 
  useFormAccessibility,
  useModalAccessibility 
} from '../useAccessibility';
import * as accessibilityUtils from '../../utils/accessibility';

// Mock the accessibility utils
vi.mock('../../utils/accessibility', () => ({
  focusManagement: {
    focusFirst: vi.fn(() => true),
    focusLast: vi.fn(() => true),
    trapFocus: vi.fn(() => vi.fn())
  },
  keyboardNavigation: {
    handleArrowKeys: vi.fn(),
    handleActivation: vi.fn()
  },
  ariaUtils: {
    generateId: vi.fn(() => 'test-id'),
    setupDescribedBy: vi.fn(),
    setupLabelledBy: vi.fn(),
    updateLiveRegion: vi.fn()
  },
  announceToScreenReader: vi.fn(),
  reducedMotion: {
    prefersReducedMotion: vi.fn(() => false),
    conditionalAnimation: vi.fn((cls) => cls)
  },
  touchAccessibility: {
    addTouchFeedback: vi.fn(),
    meetsTouchTargetSize: vi.fn(() => true)
  }
}));

const mockAccessibilityUtils = accessibilityUtils as any;

describe('useAccessibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('provides focus management functions', () => {
    const { result } = renderHook(() => useAccessibility());

    expect(typeof result.current.focusFirst).toBe('function');
    expect(typeof result.current.focusLast).toBe('function');
    expect(typeof result.current.trapFocusInContainer).toBe('function');
    expect(typeof result.current.releaseFocusTrap).toBe('function');
  });

  it('provides keyboard navigation functions', () => {
    const { result } = renderHook(() => useAccessibility());

    expect(typeof result.current.handleArrowNavigation).toBe('function');
    expect(typeof result.current.handleActivation).toBe('function');
  });

  it('provides ARIA utility functions', () => {
    const { result } = renderHook(() => useAccessibility());

    expect(typeof result.current.generateId).toBe('function');
    expect(typeof result.current.setupDescribedBy).toBe('function');
    expect(typeof result.current.setupLabelledBy).toBe('function');
  });

  it('provides announcement function', () => {
    const { result } = renderHook(() => useAccessibility());

    result.current.announce('Test message');
    expect(mockAccessibilityUtils.announceToScreenReader).toHaveBeenCalledWith('Test message', 'polite');

    result.current.announce('Urgent message', 'assertive');
    expect(mockAccessibilityUtils.announceToScreenReader).toHaveBeenCalledWith('Urgent message', 'assertive');
  });

  it('provides motion preference functions', () => {
    const { result } = renderHook(() => useAccessibility());

    result.current.prefersReducedMotion();
    expect(mockAccessibilityUtils.reducedMotion.prefersReducedMotion).toHaveBeenCalled();

    result.current.getAnimationClass('animate-spin');
    expect(mockAccessibilityUtils.reducedMotion.conditionalAnimation).toHaveBeenCalledWith('animate-spin');
  });

  it('provides touch accessibility functions', () => {
    const { result } = renderHook(() => useAccessibility());
    const mockElement = document.createElement('div');

    result.current.enhanceTouchTarget(mockElement);
    expect(mockAccessibilityUtils.touchAccessibility.addTouchFeedback).toHaveBeenCalledWith(mockElement);

    result.current.checkTouchTargetSize(mockElement);
    expect(mockAccessibilityUtils.touchAccessibility.meetsTouchTargetSize).toHaveBeenCalledWith(mockElement);
  });

  it('manages focus trap state', () => {
    const { result } = renderHook(() => useAccessibility({ trapFocus: true }));

    expect(result.current.focusTrapped).toBe(false);

    // Mock container ref
    const mockContainer = document.createElement('div');
    result.current.containerRef.current = mockContainer;

    act(() => {
      result.current.trapFocusInContainer();
    });

    expect(result.current.focusTrapped).toBe(true);
    expect(mockAccessibilityUtils.focusManagement.trapFocus).toHaveBeenCalledWith(mockContainer);

    act(() => {
      result.current.releaseFocusTrap();
    });

    expect(result.current.focusTrapped).toBe(false);
  });

  it('respects accessibility options', () => {
    const { result: disabledResult } = renderHook(() => 
      useAccessibility({ 
        manageFocus: false, 
        enableKeyboardNavigation: false,
        respectReducedMotion: false 
      })
    );

    const mockContainer = document.createElement('div');
    disabledResult.current.containerRef.current = mockContainer;

    // Focus management should not work when disabled
    const focusResult = disabledResult.current.focusFirst();
    expect(focusResult).toBe(false);
    expect(mockAccessibilityUtils.focusManagement.focusFirst).not.toHaveBeenCalled();

    // Animation class should be returned as-is when reduced motion is not respected
    const animationClass = disabledResult.current.getAnimationClass('animate-spin');
    expect(animationClass).toBe('animate-spin');
  });
});

describe('useLiveRegion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Clean up any existing live regions
    document.querySelectorAll('[id^="live-region"]').forEach(el => el.remove());
  });

  it('creates and manages live region', () => {
    const { result } = renderHook(() => useLiveRegion());

    expect(result.current.liveRegionId).toBe('test-id');
    expect(result.current.currentMessage).toBe('');

    // Check that live region element is created
    const liveRegion = document.getElementById('test-id');
    expect(liveRegion).toBeInTheDocument();
    expect(liveRegion).toHaveClass('sr-only');
    expect(liveRegion).toHaveAttribute('aria-live', 'polite');
  });

  it('updates live region with messages', () => {
    const { result } = renderHook(() => useLiveRegion());

    act(() => {
      result.current.updateLiveRegion('Test message', 'assertive');
    });

    expect(result.current.currentMessage).toBe('Test message');
    expect(mockAccessibilityUtils.ariaUtils.updateLiveRegion).toHaveBeenCalledWith(
      'test-id',
      'Test message',
      'assertive'
    );
  });

  it('clears live region', () => {
    const { result } = renderHook(() => useLiveRegion());

    act(() => {
      result.current.updateLiveRegion('Test message');
    });

    expect(result.current.currentMessage).toBe('Test message');

    act(() => {
      result.current.clearLiveRegion();
    });

    expect(result.current.currentMessage).toBe('');
    expect(mockAccessibilityUtils.ariaUtils.updateLiveRegion).toHaveBeenCalledWith(
      'test-id',
      '',
      'polite'
    );
  });

  it('cleans up live region on unmount', () => {
    const { unmount } = renderHook(() => useLiveRegion());

    const liveRegion = document.getElementById('test-id');
    expect(liveRegion).toBeInTheDocument();

    unmount();

    expect(document.getElementById('test-id')).not.toBeInTheDocument();
  });
});

describe('useSkipLinks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('registers skip targets', () => {
    const { result } = renderHook(() => useSkipLinks());
    const mockElement = document.createElement('div');

    act(() => {
      result.current.registerSkipTarget('main', mockElement);
    });

    expect(mockElement.id).toBe('test-id');
  });

  it('creates skip links', () => {
    const { result } = renderHook(() => useSkipLinks());
    const mockElement = document.createElement('div');
    mockElement.id = 'main-content';

    act(() => {
      result.current.registerSkipTarget('main', mockElement);
    });

    const skipLinkProps = result.current.createSkipLink('main', 'Skip to main content');

    expect(skipLinkProps).toEqual({
      href: '#main-content',
      onClick: expect.any(Function),
      onKeyDown: expect.any(Function),
      children: 'Skip to main content',
      className: expect.stringContaining('sr-only')
    });
  });

  it('handles skip navigation', () => {
    const { result } = renderHook(() => useSkipLinks());
    const mockElement = document.createElement('div');
    mockElement.focus = vi.fn();
    mockElement.scrollIntoView = vi.fn();

    act(() => {
      result.current.registerSkipTarget('main', mockElement);
    });

    act(() => {
      result.current.skipTo('main');
    });

    expect(mockElement.focus).toHaveBeenCalled();
    expect(mockElement.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start'
    });
    expect(mockAccessibilityUtils.announceToScreenReader).toHaveBeenCalledWith(
      'Skipped to main',
      'polite'
    );
  });
});

describe('useFormAccessibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('manages field errors and touched state', () => {
    const { result } = renderHook(() => useFormAccessibility());

    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
    expect(result.current.hasErrors).toBe(false);

    act(() => {
      result.current.setFieldError('email', 'Email is required');
      result.current.setFieldTouched('email');
    });

    expect(result.current.errors.email).toBe('Email is required');
    expect(result.current.touched.email).toBe(true);
    expect(result.current.hasErrors).toBe(true);
  });

  it('provides field props with accessibility attributes', () => {
    const { result } = renderHook(() => useFormAccessibility());

    act(() => {
      result.current.setFieldError('email', 'Email is required');
      result.current.setFieldTouched('email');
    });

    const fieldProps = result.current.getFieldProps('email', 'Email address');

    expect(fieldProps['aria-invalid']).toBe(true);
    expect(fieldProps['aria-describedby']).toBe('test-id');
    expect(fieldProps['aria-label']).toBe('Email address');
    expect(fieldProps.hasError).toBe(true);
    expect(fieldProps.errorMessage).toBe('Email is required');
  });

  it('clears field errors', () => {
    const { result } = renderHook(() => useFormAccessibility());

    act(() => {
      result.current.setFieldError('email', 'Email is required');
    });

    expect(result.current.errors.email).toBe('Email is required');

    act(() => {
      result.current.clearFieldError('email');
    });

    expect(result.current.errors.email).toBeUndefined();
  });

  it('announces form errors', () => {
    const { result } = renderHook(() => useFormAccessibility());

    act(() => {
      result.current.setFieldError('email', 'Email is required');
      result.current.setFieldError('password', 'Password is required');
      result.current.setFieldTouched('email');
      result.current.setFieldTouched('password');
    });

    act(() => {
      result.current.announceFormErrors();
    });

    expect(mockAccessibilityUtils.announceToScreenReader).toHaveBeenCalledWith(
      'Form has 2 errors. Please review and correct.',
      'assertive'
    );
  });
});

describe('useModalAccessibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.body.style.overflow = '';
    
    // Mock document.activeElement
    Object.defineProperty(document, 'activeElement', {
      value: document.createElement('button'),
      writable: true
    });
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('manages modal accessibility when opened', () => {
    const { result } = renderHook(() => useModalAccessibility(true));

    expect(document.body.style.overflow).toBe('hidden');
    expect(mockAccessibilityUtils.announceToScreenReader).toHaveBeenCalledWith(
      'Modal dialog opened',
      'assertive'
    );

    expect(result.current.modalProps).toEqual({
      role: 'dialog',
      'aria-modal': true,
      tabIndex: -1
    });
  });

  it('restores state when modal is closed', () => {
    const previousFocus = document.createElement('input');
    previousFocus.focus = vi.fn();
    document.activeElement = previousFocus;

    const { rerender } = renderHook(
      ({ isOpen }) => useModalAccessibility(isOpen),
      { initialProps: { isOpen: true } }
    );

    expect(document.body.style.overflow).toBe('hidden');

    rerender({ isOpen: false });

    expect(document.body.style.overflow).toBe('');
    expect(previousFocus.focus).toHaveBeenCalled();
    expect(mockAccessibilityUtils.announceToScreenReader).toHaveBeenCalledWith(
      'Modal dialog closed',
      'polite'
    );
  });

  it('handles escape key events', () => {
    renderHook(() => useModalAccessibility(true));

    const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
    const preventDefaultSpy = vi.spyOn(escapeEvent, 'preventDefault');

    document.dispatchEvent(escapeEvent);

    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it('cleans up on unmount', () => {
    const { unmount } = renderHook(() => useModalAccessibility(true));

    expect(document.body.style.overflow).toBe('hidden');

    unmount();

    expect(document.body.style.overflow).toBe('');
  });
});
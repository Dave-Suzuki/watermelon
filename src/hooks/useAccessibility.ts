// Comprehensive accessibility hook for the Watermelon Picker app

import { useEffect, useRef, useState, useCallback } from 'react';
import { 
  focusManagement, 
  keyboardNavigation, 
  ariaUtils, 
  announceToScreenReader,
  reducedMotion,
  touchAccessibility
} from '../utils/accessibility';

export interface AccessibilityOptions {
  announcePageChanges?: boolean;
  manageFocus?: boolean;
  trapFocus?: boolean;
  enableKeyboardNavigation?: boolean;
  respectReducedMotion?: boolean;
}

export const useAccessibility = (options: AccessibilityOptions = {}) => {
  const {
    announcePageChanges = true,
    manageFocus = true,
    trapFocus = false,
    enableKeyboardNavigation = true,
    respectReducedMotion = true
  } = options;

  const containerRef = useRef<HTMLElement>(null);
  const [focusTrapped, setFocusTrapped] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  // Focus management
  const focusFirst = useCallback(() => {
    if (containerRef.current && manageFocus) {
      return focusManagement.focusFirst(containerRef.current);
    }
    return false;
  }, [manageFocus]);

  const focusLast = useCallback(() => {
    if (containerRef.current && manageFocus) {
      return focusManagement.focusLast(containerRef.current);
    }
    return false;
  }, [manageFocus]);

  const trapFocusInContainer = useCallback(() => {
    if (containerRef.current && trapFocus && !focusTrapped) {
      cleanupRef.current = focusManagement.trapFocus(containerRef.current);
      setFocusTrapped(true);
    }
  }, [trapFocus, focusTrapped]);

  const releaseFocusTrap = useCallback(() => {
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
      setFocusTrapped(false);
    }
  }, []);

  // Keyboard navigation
  const handleArrowNavigation = useCallback((
    event: KeyboardEvent,
    items: HTMLElement[],
    currentIndex: number,
    onIndexChange: (newIndex: number) => void
  ) => {
    if (enableKeyboardNavigation) {
      keyboardNavigation.handleArrowKeys(event, items, currentIndex, onIndexChange);
    }
  }, [enableKeyboardNavigation]);

  const handleActivation = useCallback((event: KeyboardEvent, callback: () => void) => {
    if (enableKeyboardNavigation) {
      keyboardNavigation.handleActivation(event, callback);
    }
  }, [enableKeyboardNavigation]);

  // ARIA utilities
  const generateId = useCallback((prefix?: string) => {
    return ariaUtils.generateId(prefix);
  }, []);

  const setupDescribedBy = useCallback((element: HTMLElement, descriptionId: string) => {
    ariaUtils.setupDescribedBy(element, descriptionId);
  }, []);

  const setupLabelledBy = useCallback((element: HTMLElement, labelId: string) => {
    ariaUtils.setupLabelledBy(element, labelId);
  }, []);

  // Announcements
  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    announceToScreenReader(message, priority);
  }, []);

  // Motion preferences
  const prefersReducedMotion = useCallback(() => {
    return respectReducedMotion ? reducedMotion.prefersReducedMotion() : false;
  }, [respectReducedMotion]);

  const getAnimationClass = useCallback((animationClass: string) => {
    return respectReducedMotion ? reducedMotion.conditionalAnimation(animationClass) : animationClass;
  }, [respectReducedMotion]);

  // Touch accessibility
  const enhanceTouchTarget = useCallback((element: HTMLElement) => {
    touchAccessibility.addTouchFeedback(element);
  }, []);

  const checkTouchTargetSize = useCallback((element: HTMLElement) => {
    return touchAccessibility.meetsTouchTargetSize(element);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      releaseFocusTrap();
    };
  }, [releaseFocusTrap]);

  return {
    containerRef,
    focusFirst,
    focusLast,
    trapFocusInContainer,
    releaseFocusTrap,
    handleArrowNavigation,
    handleActivation,
    generateId,
    setupDescribedBy,
    setupLabelledBy,
    announce,
    prefersReducedMotion,
    getAnimationClass,
    enhanceTouchTarget,
    checkTouchTargetSize,
    focusTrapped
  };
};

// Hook for managing live regions
export const useLiveRegion = (regionId?: string) => {
  const [liveRegionId] = useState(regionId || ariaUtils.generateId('live-region'));
  const [currentMessage, setCurrentMessage] = useState('');

  const updateLiveRegion = useCallback((
    message: string, 
    priority: 'polite' | 'assertive' = 'polite'
  ) => {
    setCurrentMessage(message);
    ariaUtils.updateLiveRegion(liveRegionId, message, priority);
  }, [liveRegionId]);

  const clearLiveRegion = useCallback(() => {
    setCurrentMessage('');
    ariaUtils.updateLiveRegion(liveRegionId, '', 'polite');
  }, [liveRegionId]);

  // Create live region element if it doesn't exist
  useEffect(() => {
    let liveRegion = document.getElementById(liveRegionId);
    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.id = liveRegionId;
      liveRegion.className = 'sr-only';
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');
      document.body.appendChild(liveRegion);
    }

    return () => {
      const region = document.getElementById(liveRegionId);
      if (region) {
        document.body.removeChild(region);
      }
    };
  }, [liveRegionId]);

  return {
    liveRegionId,
    updateLiveRegion,
    clearLiveRegion,
    currentMessage
  };
};

// Hook for managing skip links
export const useSkipLinks = () => {
  const skipLinks = useRef<{ [key: string]: HTMLElement }>({});

  const registerSkipTarget = useCallback((key: string, element: HTMLElement) => {
    skipLinks.current[key] = element;
    if (!element.id) {
      element.id = ariaUtils.generateId(`skip-target-${key}`);
    }
  }, []);

  const skipTo = useCallback((key: string) => {
    const target = skipLinks.current[key];
    if (target) {
      target.focus();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      announceToScreenReader(`Skipped to ${key}`, 'polite');
    }
  }, []);

  const createSkipLink = useCallback((key: string, label: string) => {
    const target = skipLinks.current[key];
    if (!target) return null;

    return {
      href: `#${target.id}`,
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        skipTo(key);
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          skipTo(key);
        }
      },
      children: label,
      className: 'sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 bg-blue-600 text-white p-2 z-50'
    };
  }, [skipTo]);

  return {
    registerSkipTarget,
    skipTo,
    createSkipLink
  };
};

// Hook for managing form accessibility
export const useFormAccessibility = () => {
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

  const setFieldError = useCallback((fieldName: string, error: string) => {
    setErrors(prev => ({ ...prev, [fieldName]: error }));
  }, []);

  const clearFieldError = useCallback((fieldName: string) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  }, []);

  const setFieldTouched = useCallback((fieldName: string, isTouched: boolean = true) => {
    setTouched(prev => ({ ...prev, [fieldName]: isTouched }));
  }, []);

  const getFieldProps = useCallback((fieldName: string, label?: string) => {
    const hasError = errors[fieldName] && touched[fieldName];
    const errorId = hasError ? ariaUtils.generateId(`${fieldName}-error`) : undefined;
    const describedBy = hasError ? errorId : undefined;

    return {
      'aria-invalid': hasError,
      'aria-describedby': describedBy,
      'aria-label': label,
      onBlur: () => setFieldTouched(fieldName),
      errorId,
      hasError,
      errorMessage: errors[fieldName]
    };
  }, [errors, touched, setFieldTouched]);

  const announceFormErrors = useCallback(() => {
    const errorFields = Object.keys(errors).filter(field => touched[field]);
    if (errorFields.length > 0) {
      const message = `Form has ${errorFields.length} error${errorFields.length > 1 ? 's' : ''}. Please review and correct.`;
      announceToScreenReader(message, 'assertive');
    }
  }, [errors, touched]);

  return {
    errors,
    touched,
    setFieldError,
    clearFieldError,
    setFieldTouched,
    getFieldProps,
    announceFormErrors,
    hasErrors: Object.keys(errors).some(field => touched[field])
  };
};

// Hook for managing modal accessibility
export const useModalAccessibility = (isOpen: boolean) => {
  const modalRef = useRef<HTMLElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const { trapFocusInContainer, releaseFocusTrap } = useAccessibility({ trapFocus: true });

  useEffect(() => {
    if (isOpen) {
      // Store current focus
      previousFocusRef.current = document.activeElement as HTMLElement;
      
      // Trap focus in modal
      if (modalRef.current) {
        trapFocusInContainer();
      }

      // Prevent body scroll
      document.body.style.overflow = 'hidden';

      // Announce modal opening
      announceToScreenReader('Modal dialog opened', 'assertive');
    } else {
      // Release focus trap
      releaseFocusTrap();

      // Restore previous focus
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
      }

      // Restore body scroll
      document.body.style.overflow = '';

      // Announce modal closing
      announceToScreenReader('Modal dialog closed', 'polite');
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, trapFocusInContainer, releaseFocusTrap]);

  const handleEscapeKey = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      // Modal should handle its own closing logic
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey);
      return () => document.removeEventListener('keydown', handleEscapeKey);
    }
  }, [isOpen, handleEscapeKey]);

  return {
    modalRef,
    modalProps: {
      role: 'dialog',
      'aria-modal': true,
      tabIndex: -1
    }
  };
};
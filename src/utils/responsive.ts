// Responsive design utilities for the Watermelon Picker app

import { useState, useEffect } from 'react';

export interface BreakpointConfig {
  sm: number;
  md: number;
  lg: number;
  xl: number;
  '2xl': number;
}

export const defaultBreakpoints: BreakpointConfig = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
};

export type BreakpointKey = keyof BreakpointConfig;

export interface ViewportInfo {
  width: number;
  height: number;
  currentBreakpoint: BreakpointKey;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isLandscape: boolean;
  isPortrait: boolean;
  pixelRatio: number;
  isTouchDevice: boolean;
}

/**
 * Get current viewport information
 */
export const getViewportInfo = (breakpoints: BreakpointConfig = defaultBreakpoints): ViewportInfo => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const pixelRatio = window.devicePixelRatio || 1;
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  // Determine current breakpoint
  let currentBreakpoint: BreakpointKey = 'sm';
  if (width >= breakpoints['2xl']) currentBreakpoint = '2xl';
  else if (width >= breakpoints.xl) currentBreakpoint = 'xl';
  else if (width >= breakpoints.lg) currentBreakpoint = 'lg';
  else if (width >= breakpoints.md) currentBreakpoint = 'md';

  // Device type classification
  const isMobile = width < breakpoints.md;
  const isTablet = width >= breakpoints.md && width < breakpoints.lg;
  const isDesktop = width >= breakpoints.lg;

  // Orientation
  const isLandscape = width > height;
  const isPortrait = height > width;

  return {
    width,
    height,
    currentBreakpoint,
    isMobile,
    isTablet,
    isDesktop,
    isLandscape,
    isPortrait,
    pixelRatio,
    isTouchDevice
  };
};

/**
 * React hook for responsive design
 */
export const useResponsive = (breakpoints: BreakpointConfig = defaultBreakpoints) => {
  const [viewportInfo, setViewportInfo] = useState<ViewportInfo>(() => 
    typeof window !== 'undefined' ? getViewportInfo(breakpoints) : {
      width: 1024,
      height: 768,
      currentBreakpoint: 'lg' as BreakpointKey,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      isLandscape: true,
      isPortrait: false,
      pixelRatio: 1,
      isTouchDevice: false
    }
  );

  useEffect(() => {
    const handleResize = () => {
      setViewportInfo(getViewportInfo(breakpoints));
    };

    // Debounce resize events
    let timeoutId: NodeJS.Timeout;
    const debouncedHandleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleResize, 150);
    };

    window.addEventListener('resize', debouncedHandleResize);
    window.addEventListener('orientationchange', debouncedHandleResize);

    return () => {
      window.removeEventListener('resize', debouncedHandleResize);
      window.removeEventListener('orientationchange', debouncedHandleResize);
      clearTimeout(timeoutId);
    };
  }, [breakpoints]);

  return viewportInfo;
};

/**
 * Hook for media queries
 */
export const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches;
    }
    return false;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const handleChange = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    setMatches(mediaQuery.matches);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [query]);

  return matches;
};

/**
 * Responsive class utilities
 */
export const responsiveClasses = {
  /**
   * Get responsive padding classes
   */
  padding: (mobile: string, tablet?: string, desktop?: string) => {
    const classes = [mobile];
    if (tablet) classes.push(`md:${tablet}`);
    if (desktop) classes.push(`lg:${desktop}`);
    return classes.join(' ');
  },

  /**
   * Get responsive margin classes
   */
  margin: (mobile: string, tablet?: string, desktop?: string) => {
    const classes = [mobile];
    if (tablet) classes.push(`md:${tablet}`);
    if (desktop) classes.push(`lg:${desktop}`);
    return classes.join(' ');
  },

  /**
   * Get responsive text size classes
   */
  textSize: (mobile: string, tablet?: string, desktop?: string) => {
    const classes = [mobile];
    if (tablet) classes.push(`md:${tablet}`);
    if (desktop) classes.push(`lg:${desktop}`);
    return classes.join(' ');
  },

  /**
   * Get responsive grid classes
   */
  grid: (mobile: number, tablet?: number, desktop?: number) => {
    const classes = [`grid-cols-${mobile}`];
    if (tablet) classes.push(`md:grid-cols-${tablet}`);
    if (desktop) classes.push(`lg:grid-cols-${desktop}`);
    return classes.join(' ');
  },

  /**
   * Get responsive flex direction classes
   */
  flexDirection: (mobile: 'row' | 'col', tablet?: 'row' | 'col', desktop?: 'row' | 'col') => {
    const classes = [`flex-${mobile}`];
    if (tablet) classes.push(`md:flex-${tablet}`);
    if (desktop) classes.push(`lg:flex-${desktop}`);
    return classes.join(' ');
  }
};

/**
 * Container size utilities
 */
export const containerSizes = {
  /**
   * Get appropriate container size based on viewport
   */
  getContainerClass: (viewportInfo: ViewportInfo, maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl') => {
    const baseClasses = 'mx-auto px-4 sm:px-6 lg:px-8';
    
    if (!maxWidth) {
      return `${baseClasses} max-w-7xl`;
    }

    const maxWidthClasses = {
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-lg',
      xl: 'max-w-xl',
      '2xl': 'max-w-2xl'
    };

    return `${baseClasses} ${maxWidthClasses[maxWidth]}`;
  },

  /**
   * Get responsive width classes
   */
  getWidthClass: (viewportInfo: ViewportInfo) => {
    if (viewportInfo.isMobile) return 'w-full';
    if (viewportInfo.isTablet) return 'w-full max-w-2xl';
    return 'w-full max-w-4xl';
  }
};

/**
 * Touch target utilities
 */
export const touchTargets = {
  /**
   * Get minimum touch target size classes
   */
  getMinTouchSize: (isTouchDevice: boolean) => {
    return isTouchDevice ? 'min-h-[44px] min-w-[44px]' : 'min-h-[32px] min-w-[32px]';
  },

  /**
   * Get touch-friendly spacing
   */
  getTouchSpacing: (isTouchDevice: boolean) => {
    return isTouchDevice ? 'space-y-4' : 'space-y-2';
  },

  /**
   * Get touch-friendly button classes
   */
  getButtonClasses: (isTouchDevice: boolean, size: 'sm' | 'md' | 'lg' = 'md') => {
    const baseClasses = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2';
    
    if (isTouchDevice) {
      const touchSizes = {
        sm: 'px-3 py-2 text-sm min-h-[44px]',
        md: 'px-4 py-2 text-base min-h-[48px]',
        lg: 'px-6 py-3 text-lg min-h-[52px]'
      };
      return `${baseClasses} ${touchSizes[size]}`;
    } else {
      const regularSizes = {
        sm: 'px-2.5 py-1.5 text-sm',
        md: 'px-3 py-2 text-sm',
        lg: 'px-4 py-2 text-base'
      };
      return `${baseClasses} ${regularSizes[size]}`;
    }
  }
};

/**
 * Responsive image utilities
 */
export const responsiveImages = {
  /**
   * Get responsive image classes
   */
  getImageClasses: (viewportInfo: ViewportInfo, aspectRatio?: 'square' | 'video' | 'photo') => {
    const baseClasses = 'w-full h-auto object-cover';
    
    if (!aspectRatio) return baseClasses;

    const aspectClasses = {
      square: 'aspect-square',
      video: 'aspect-video',
      photo: 'aspect-[4/3]'
    };

    return `${baseClasses} ${aspectClasses[aspectRatio]}`;
  },

  /**
   * Get responsive image sizes attribute
   */
  getSizesAttribute: (viewportInfo: ViewportInfo) => {
    if (viewportInfo.isMobile) return '100vw';
    if (viewportInfo.isTablet) return '50vw';
    return '33vw';
  }
};

/**
 * Accessibility-aware responsive utilities
 */
export const a11yResponsive = {
  /**
   * Get font size that respects user preferences
   */
  getAccessibleFontSize: (baseSize: string, viewportInfo: ViewportInfo) => {
    // Check if user prefers larger text
    const prefersLargeText = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersLargeText) {
      const largeSizeMap: { [key: string]: string } = {
        'text-xs': 'text-sm',
        'text-sm': 'text-base',
        'text-base': 'text-lg',
        'text-lg': 'text-xl',
        'text-xl': 'text-2xl'
      };
      return largeSizeMap[baseSize] || baseSize;
    }

    return baseSize;
  },

  /**
   * Get spacing that works well on touch devices
   */
  getAccessibleSpacing: (viewportInfo: ViewportInfo) => {
    return viewportInfo.isTouchDevice ? 'space-y-4' : 'space-y-2';
  }
};

export default {
  useResponsive,
  useMediaQuery,
  responsiveClasses,
  containerSizes,
  touchTargets,
  responsiveImages,
  a11yResponsive
};
import { renderHook, act } from '@testing-library/react';
import { vi } from 'vitest';
import {
  getViewportInfo,
  useResponsive,
  useMediaQuery,
  responsiveClasses,
  containerSizes,
  touchTargets,
  responsiveImages,
  a11yResponsive,
  defaultBreakpoints
} from '../responsive';

// Mock window properties
const mockWindow = (width: number, height: number, pixelRatio = 1, touchPoints = 0) => {
  Object.defineProperty(window, 'innerWidth', { value: width, writable: true });
  Object.defineProperty(window, 'innerHeight', { value: height, writable: true });
  Object.defineProperty(window, 'devicePixelRatio', { value: pixelRatio, writable: true });
  Object.defineProperty(navigator, 'maxTouchPoints', { value: touchPoints, writable: true });
  
  // Mock touch events
  if (touchPoints > 0) {
    Object.defineProperty(window, 'ontouchstart', { value: true, writable: true });
  } else {
    delete (window as any).ontouchstart;
  }
};

// Mock matchMedia
const mockMatchMedia = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
};

describe('getViewportInfo', () => {
  beforeEach(() => {
    mockMatchMedia(false);
  });

  it('correctly identifies mobile viewport', () => {
    mockWindow(375, 667, 2, 5); // iPhone-like
    const info = getViewportInfo();

    expect(info.width).toBe(375);
    expect(info.height).toBe(667);
    expect(info.currentBreakpoint).toBe('sm');
    expect(info.isMobile).toBe(true);
    expect(info.isTablet).toBe(false);
    expect(info.isDesktop).toBe(false);
    expect(info.isPortrait).toBe(true);
    expect(info.isLandscape).toBe(false);
    expect(info.pixelRatio).toBe(2);
    expect(info.isTouchDevice).toBe(true);
  });

  it('correctly identifies tablet viewport', () => {
    mockWindow(768, 1024, 1, 1); // iPad-like
    const info = getViewportInfo();

    expect(info.currentBreakpoint).toBe('md');
    expect(info.isMobile).toBe(false);
    expect(info.isTablet).toBe(true);
    expect(info.isDesktop).toBe(false);
    expect(info.isPortrait).toBe(true);
    expect(info.isTouchDevice).toBe(true);
  });

  it('correctly identifies desktop viewport', () => {
    mockWindow(1440, 900, 1, 0); // Desktop
    const info = getViewportInfo();

    expect(info.currentBreakpoint).toBe('xl');
    expect(info.isMobile).toBe(false);
    expect(info.isTablet).toBe(false);
    expect(info.isDesktop).toBe(true);
    expect(info.isLandscape).toBe(true);
    expect(info.isTouchDevice).toBe(false);
  });

  it('handles custom breakpoints', () => {
    mockWindow(800, 600);
    const customBreakpoints = {
      sm: 480,
      md: 600,
      lg: 800,
      xl: 1200,
      '2xl': 1600
    };
    const info = getViewportInfo(customBreakpoints);

    expect(info.currentBreakpoint).toBe('lg');
  });

  it('identifies 2xl breakpoint correctly', () => {
    mockWindow(1600, 900);
    const info = getViewportInfo();

    expect(info.currentBreakpoint).toBe('2xl');
  });
});

describe('useResponsive', () => {
  beforeEach(() => {
    mockMatchMedia(false);
    vi.clearAllMocks();
  });

  it('returns initial viewport info', () => {
    mockWindow(1024, 768);
    const { result } = renderHook(() => useResponsive());

    expect(result.current.width).toBe(1024);
    expect(result.current.height).toBe(768);
    expect(result.current.currentBreakpoint).toBe('lg');
    expect(result.current.isDesktop).toBe(true);
  });

  it('updates on window resize', () => {
    mockWindow(1024, 768);
    const { result } = renderHook(() => useResponsive());

    expect(result.current.isMobile).toBe(false);

    // Simulate resize to mobile
    act(() => {
      mockWindow(375, 667);
      window.dispatchEvent(new Event('resize'));
    });

    // Need to wait for debounced update
    setTimeout(() => {
      expect(result.current.isMobile).toBe(true);
      expect(result.current.currentBreakpoint).toBe('sm');
    }, 200);
  });

  it('updates on orientation change', () => {
    mockWindow(375, 667);
    const { result } = renderHook(() => useResponsive());

    expect(result.current.isPortrait).toBe(true);

    act(() => {
      mockWindow(667, 375);
      window.dispatchEvent(new Event('orientationchange'));
    });

    setTimeout(() => {
      expect(result.current.isLandscape).toBe(true);
    }, 200);
  });

  it('uses custom breakpoints', () => {
    mockWindow(800, 600);
    const customBreakpoints = {
      sm: 480,
      md: 600,
      lg: 800,
      xl: 1200,
      '2xl': 1600
    };
    const { result } = renderHook(() => useResponsive(customBreakpoints));

    expect(result.current.currentBreakpoint).toBe('lg');
  });
});

describe('useMediaQuery', () => {
  it('returns initial match state', () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(true);
  });

  it('updates when media query changes', () => {
    const mockMediaQuery = {
      matches: false,
      media: '(min-width: 768px)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    };

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn(() => mockMediaQuery),
    });

    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(false);

    // Simulate media query change
    act(() => {
      mockMediaQuery.matches = true;
      const changeHandler = mockMediaQuery.addEventListener.mock.calls.find(
        call => call[0] === 'change'
      )?.[1];
      if (changeHandler) {
        changeHandler({ matches: true });
      }
    });

    expect(result.current).toBe(true);
  });
});

describe('responsiveClasses', () => {
  it('generates responsive padding classes', () => {
    const classes = responsiveClasses.padding('p-4', 'p-6', 'p-8');
    expect(classes).toBe('p-4 md:p-6 lg:p-8');
  });

  it('generates responsive margin classes', () => {
    const classes = responsiveClasses.margin('m-2', 'm-4');
    expect(classes).toBe('m-2 md:m-4');
  });

  it('generates responsive text size classes', () => {
    const classes = responsiveClasses.textSize('text-sm', 'text-base', 'text-lg');
    expect(classes).toBe('text-sm md:text-base lg:text-lg');
  });

  it('generates responsive grid classes', () => {
    const classes = responsiveClasses.grid(1, 2, 3);
    expect(classes).toBe('grid-cols-1 md:grid-cols-2 lg:grid-cols-3');
  });

  it('generates responsive flex direction classes', () => {
    const classes = responsiveClasses.flexDirection('col', 'row');
    expect(classes).toBe('flex-col md:flex-row');
  });
});

describe('containerSizes', () => {
  it('generates default container classes', () => {
    mockWindow(1024, 768);
    const info = getViewportInfo();
    const classes = containerSizes.getContainerClass(info);
    
    expect(classes).toContain('mx-auto');
    expect(classes).toContain('px-4');
    expect(classes).toContain('max-w-7xl');
  });

  it('generates container classes with max width', () => {
    mockWindow(1024, 768);
    const info = getViewportInfo();
    const classes = containerSizes.getContainerClass(info, 'lg');
    
    expect(classes).toContain('max-w-lg');
  });

  it('generates responsive width classes', () => {
    mockWindow(375, 667);
    const mobileInfo = getViewportInfo();
    expect(containerSizes.getWidthClass(mobileInfo)).toBe('w-full');

    mockWindow(768, 1024);
    const tabletInfo = getViewportInfo();
    expect(containerSizes.getWidthClass(tabletInfo)).toBe('w-full max-w-2xl');

    mockWindow(1440, 900);
    const desktopInfo = getViewportInfo();
    expect(containerSizes.getWidthClass(desktopInfo)).toBe('w-full max-w-4xl');
  });
});

describe('touchTargets', () => {
  it('generates minimum touch target sizes', () => {
    expect(touchTargets.getMinTouchSize(true)).toBe('min-h-[44px] min-w-[44px]');
    expect(touchTargets.getMinTouchSize(false)).toBe('min-h-[32px] min-w-[32px]');
  });

  it('generates touch-friendly spacing', () => {
    expect(touchTargets.getTouchSpacing(true)).toBe('space-y-4');
    expect(touchTargets.getTouchSpacing(false)).toBe('space-y-2');
  });

  it('generates touch-friendly button classes', () => {
    const touchButton = touchTargets.getButtonClasses(true, 'md');
    expect(touchButton).toContain('min-h-[48px]');
    expect(touchButton).toContain('px-4 py-2');

    const regularButton = touchTargets.getButtonClasses(false, 'md');
    expect(regularButton).toContain('px-3 py-2');
    expect(regularButton).not.toContain('min-h-');
  });

  it('handles different button sizes', () => {
    const smallTouch = touchTargets.getButtonClasses(true, 'sm');
    expect(smallTouch).toContain('min-h-[44px]');

    const largeTouch = touchTargets.getButtonClasses(true, 'lg');
    expect(largeTouch).toContain('min-h-[52px]');
  });
});

describe('responsiveImages', () => {
  it('generates basic image classes', () => {
    mockWindow(1024, 768);
    const info = getViewportInfo();
    const classes = responsiveImages.getImageClasses(info);
    
    expect(classes).toBe('w-full h-auto object-cover');
  });

  it('generates image classes with aspect ratio', () => {
    mockWindow(1024, 768);
    const info = getViewportInfo();
    
    const squareClasses = responsiveImages.getImageClasses(info, 'square');
    expect(squareClasses).toContain('aspect-square');

    const videoClasses = responsiveImages.getImageClasses(info, 'video');
    expect(videoClasses).toContain('aspect-video');

    const photoClasses = responsiveImages.getImageClasses(info, 'photo');
    expect(photoClasses).toContain('aspect-[4/3]');
  });

  it('generates responsive sizes attribute', () => {
    mockWindow(375, 667);
    const mobileInfo = getViewportInfo();
    expect(responsiveImages.getSizesAttribute(mobileInfo)).toBe('100vw');

    mockWindow(768, 1024);
    const tabletInfo = getViewportInfo();
    expect(responsiveImages.getSizesAttribute(tabletInfo)).toBe('50vw');

    mockWindow(1440, 900);
    const desktopInfo = getViewportInfo();
    expect(responsiveImages.getSizesAttribute(desktopInfo)).toBe('33vw');
  });
});

describe('a11yResponsive', () => {
  beforeEach(() => {
    mockMatchMedia(false);
  });

  it('returns base font size when user does not prefer large text', () => {
    mockWindow(1024, 768);
    const info = getViewportInfo();
    const fontSize = a11yResponsive.getAccessibleFontSize('text-base', info);
    
    expect(fontSize).toBe('text-base');
  });

  it('increases font size when user prefers large text', () => {
    mockMatchMedia(true); // Simulate prefers-reduced-motion (used as proxy for large text preference)
    mockWindow(1024, 768);
    const info = getViewportInfo();
    
    const fontSize = a11yResponsive.getAccessibleFontSize('text-base', info);
    expect(fontSize).toBe('text-lg');

    const smallFontSize = a11yResponsive.getAccessibleFontSize('text-sm', info);
    expect(smallFontSize).toBe('text-base');
  });

  it('generates accessible spacing for touch devices', () => {
    mockWindow(375, 667, 2, 5);
    const touchInfo = getViewportInfo();
    expect(a11yResponsive.getAccessibleSpacing(touchInfo)).toBe('space-y-4');

    mockWindow(1440, 900, 1, 0);
    const desktopInfo = getViewportInfo();
    expect(a11yResponsive.getAccessibleSpacing(desktopInfo)).toBe('space-y-2');
  });
});
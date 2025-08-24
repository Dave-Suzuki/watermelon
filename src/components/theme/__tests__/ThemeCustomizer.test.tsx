import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { ThemeCustomizer, ThemeSettings } from '../ThemeCustomizer';

// Mock the useAccessibility hook
vi.mock('../../../hooks/useAccessibility', () => ({
  useAccessibility: () => ({
    announce: vi.fn()
  })
}));

describe('ThemeCustomizer', () => {
  const defaultSettings: ThemeSettings = {
    colorScheme: 'light',
    accentColor: 'green',
    fontSize: 'medium',
    reducedMotion: false,
    highContrast: false
  };

  const mockOnSettingsChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    // Mock document.documentElement
    Object.defineProperty(document, 'documentElement', {
      value: {
        classList: {
          add: vi.fn(),
          remove: vi.fn()
        },
        style: {
          setProperty: vi.fn()
        }
      },
      writable: true
    });
  });

  it('renders theme customizer with all sections', () => {
    render(
      <ThemeCustomizer 
        settings={defaultSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    expect(screen.getByText('Theme & Appearance')).toBeInTheDocument();
    expect(screen.getByText('Color Scheme')).toBeInTheDocument();
    expect(screen.getByText('Accent Color')).toBeInTheDocument();
    expect(screen.getByText('Font Size')).toBeInTheDocument();
    expect(screen.getByText('Accessibility')).toBeInTheDocument();
    expect(screen.getByText('Preview')).toBeInTheDocument();
  });

  it('displays color scheme options', () => {
    render(
      <ThemeCustomizer 
        settings={defaultSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    expect(screen.getByText('Light')).toBeInTheDocument();
    expect(screen.getByText('Dark')).toBeInTheDocument();
    expect(screen.getByText('Auto')).toBeInTheDocument();
  });

  it('displays accent color options', () => {
    render(
      <ThemeCustomizer 
        settings={defaultSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    expect(screen.getByText('Green')).toBeInTheDocument();
    expect(screen.getByText('Blue')).toBeInTheDocument();
    expect(screen.getByText('Purple')).toBeInTheDocument();
    expect(screen.getByText('Orange')).toBeInTheDocument();
  });

  it('displays font size options', () => {
    render(
      <ThemeCustomizer 
        settings={defaultSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    expect(screen.getByText('Small')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('Large')).toBeInTheDocument();
  });

  it('calls onSettingsChange when color scheme is changed', async () => {
    render(
      <ThemeCustomizer 
        settings={defaultSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    const darkButton = screen.getByText('Dark');
    fireEvent.click(darkButton);
    
    await waitFor(() => {
      expect(mockOnSettingsChange).toHaveBeenCalledWith({
        ...defaultSettings,
        colorScheme: 'dark'
      });
    });
  });

  it('calls onSettingsChange when accent color is changed', async () => {
    render(
      <ThemeCustomizer 
        settings={defaultSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    const blueButton = screen.getByText('Blue');
    fireEvent.click(blueButton);
    
    await waitFor(() => {
      expect(mockOnSettingsChange).toHaveBeenCalledWith({
        ...defaultSettings,
        accentColor: 'blue'
      });
    });
  });

  it('calls onSettingsChange when font size is changed', async () => {
    render(
      <ThemeCustomizer 
        settings={defaultSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    const largeButton = screen.getByText('Large');
    fireEvent.click(largeButton);
    
    await waitFor(() => {
      expect(mockOnSettingsChange).toHaveBeenCalledWith({
        ...defaultSettings,
        fontSize: 'large'
      });
    });
  });

  it('toggles reduced motion setting', async () => {
    render(
      <ThemeCustomizer 
        settings={defaultSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    const reducedMotionCheckbox = screen.getByLabelText(/reduced motion/i);
    fireEvent.click(reducedMotionCheckbox);
    
    await waitFor(() => {
      expect(mockOnSettingsChange).toHaveBeenCalledWith({
        ...defaultSettings,
        reducedMotion: true
      });
    });
  });

  it('toggles high contrast setting', async () => {
    render(
      <ThemeCustomizer 
        settings={defaultSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    const highContrastCheckbox = screen.getByLabelText(/high contrast/i);
    fireEvent.click(highContrastCheckbox);
    
    await waitFor(() => {
      expect(mockOnSettingsChange).toHaveBeenCalledWith({
        ...defaultSettings,
        highContrast: true
      });
    });
  });

  it('resets to default settings', async () => {
    const customSettings: ThemeSettings = {
      colorScheme: 'dark',
      accentColor: 'blue',
      fontSize: 'large',
      reducedMotion: true,
      highContrast: true
    };

    render(
      <ThemeCustomizer 
        settings={customSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    const resetButton = screen.getByText('Reset to Defaults');
    fireEvent.click(resetButton);
    
    await waitFor(() => {
      expect(mockOnSettingsChange).toHaveBeenCalledWith(defaultSettings);
    });
  });

  it('shows current selection with proper styling', () => {
    const customSettings: ThemeSettings = {
      ...defaultSettings,
      colorScheme: 'dark',
      accentColor: 'blue'
    };

    render(
      <ThemeCustomizer 
        settings={customSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    // Check that selected options have the correct styling classes
    const darkButton = screen.getByText('Dark').closest('button');
    const blueButton = screen.getByText('Blue').closest('button');
    
    expect(darkButton).toHaveClass('border-green-500', 'bg-green-50');
    expect(blueButton).toHaveClass('border-gray-400', 'bg-gray-50');
  });

  it('displays preview section', () => {
    render(
      <ThemeCustomizer 
        settings={defaultSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    expect(screen.getByText('Preview')).toBeInTheDocument();
    expect(screen.getByText('Sample Assessment')).toBeInTheDocument();
    expect(screen.getByText('Primary Button')).toBeInTheDocument();
    expect(screen.getByText('Secondary Button')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(
      <ThemeCustomizer 
        settings={defaultSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    // Check that checkboxes have proper labels
    const reducedMotionCheckbox = screen.getByLabelText(/reduced motion/i);
    const highContrastCheckbox = screen.getByLabelText(/high contrast/i);
    
    expect(reducedMotionCheckbox).toBeInTheDocument();
    expect(highContrastCheckbox).toBeInTheDocument();
    
    // Check that checkboxes have aria-describedby attributes
    expect(reducedMotionCheckbox).toHaveAttribute('aria-describedby', 'reduced-motion-desc');
    expect(highContrastCheckbox).toHaveAttribute('aria-describedby', 'high-contrast-desc');
    
    // Check that buttons are focusable
    const colorSchemeButtons = screen.getAllByRole('button').filter(button => 
      ['Light', 'Dark', 'Auto'].includes(button.textContent || '')
    );
    
    colorSchemeButtons.forEach(button => {
      expect(button).toBeVisible();
    });
  });

  it('applies theme settings to document element', () => {
    const mockClassList = {
      add: vi.fn(),
      remove: vi.fn()
    };
    const mockStyle = {
      setProperty: vi.fn()
    };

    Object.defineProperty(document, 'documentElement', {
      value: {
        classList: mockClassList,
        style: mockStyle
      },
      writable: true
    });

    render(
      <ThemeCustomizer 
        settings={defaultSettings} 
        onSettingsChange={mockOnSettingsChange} 
      />
    );
    
    // Should apply initial theme settings
    expect(mockClassList.remove).toHaveBeenCalledWith('dark');
    expect(mockStyle.setProperty).toHaveBeenCalledWith('--accent-color', '#10b981');
  });
});
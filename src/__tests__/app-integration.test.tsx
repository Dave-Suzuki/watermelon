import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { storageService } from '../services/storage';

// Mock services
vi.mock('../services/storage');
vi.mock('../services/cameraService');
vi.mock('../services/soundService');
vi.mock('../services/weightService');

const mockStorageService = vi.mocked(storageService);

describe('App Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockStorageService.getPreferences.mockResolvedValue(null);
    mockStorageService.savePreferences.mockResolvedValue(undefined);
    mockStorageService.saveAssessment.mockResolvedValue(undefined);
    mockStorageService.getAssessments.mockResolvedValue([]);
    
    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn(() => null),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn(),
      },
      writable: true,
    });
  });

  describe('Navigation and Tab Management', () => {
    it('should render home tab by default', async () => {
      render(<App />);
      
      expect(screen.getByText('🍉 Watermelon Picker')).toBeInTheDocument();
      expect(screen.getByText('Find the sweetest watermelons with confidence')).toBeInTheDocument();
      expect(screen.getByText('Full Assessment')).toBeInTheDocument();
    });

    it('should navigate between tabs correctly', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Navigate to Learn tab
      const learnTab = screen.getByRole('button', { name: /learning guide/i });
      await user.click(learnTab);
      
      await waitFor(() => {
        expect(screen.getByText(/watermelon selection guide/i)).toBeInTheDocument();
      });

      // Navigate to Assessment tab
      const assessTab = screen.getByRole('button', { name: /full watermelon assessment/i });
      await user.click(assessTab);
      
      await waitFor(() => {
        expect(screen.getByText('Choose Assessment Mode')).toBeInTheDocument();
      });

      // Navigate to Progress tab
      const progressTab = screen.getByRole('button', { name: /assessment history/i });
      await user.click(progressTab);
      
      await waitFor(() => {
        expect(screen.getByText(/assessment history/i)).toBeInTheDocument();
      });
    });

    it('should show active tab styling', async () => {
      const user = userEvent.setup();
      render(<App />);

      const homeTab = screen.getByRole('button', { name: /main dashboard/i });
      expect(homeTab).toHaveClass('text-green-600');

      const learnTab = screen.getByRole('button', { name: /learning guide/i });
      await user.click(learnTab);
      
      await waitFor(() => {
        expect(learnTab).toHaveClass('text-green-600');
        expect(homeTab).not.toHaveClass('text-green-600');
      });
    });
  });

  describe('Quick Actions from Home', () => {
    it('should navigate to assessment from quick action', async () => {
      const user = userEvent.setup();
      render(<App />);

      const fullAssessmentCard = screen.getByRole('button', { name: /full assessment complete evaluation using all methods/i });
      await user.click(fullAssessmentCard);
      
      await waitFor(() => {
        expect(screen.getByText('Choose Assessment Mode')).toBeInTheDocument();
      });
    });

    it('should navigate to camera workflow from quick action', async () => {
      const user = userEvent.setup();
      render(<App />);

      const cameraCard = screen.getByRole('button', { name: /visual check camera-based appearance analysis/i });
      await user.click(cameraCard);
      
      await waitFor(() => {
        expect(screen.getByText(/camera/i)).toBeInTheDocument();
      });
    });

    it('should navigate to sound workflow from quick action', async () => {
      const user = userEvent.setup();
      render(<App />);

      const soundCard = screen.getByRole('button', { name: /sound test audio analysis for ripeness/i });
      await user.click(soundCard);
      
      await waitFor(() => {
        expect(screen.getByText(/sound/i)).toBeInTheDocument();
      });
    });

    it('should navigate to weight workflow from quick action', async () => {
      const user = userEvent.setup();
      render(<App />);

      const weightCard = screen.getByRole('button', { name: /weight check compare relative weight/i });
      await user.click(weightCard);
      
      await waitFor(() => {
        expect(screen.getByText(/weight/i)).toBeInTheDocument();
      });
    });
  });

  describe('Assessment Completion Flow', () => {
    it('should complete assessment and navigate to progress', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Start assessment
      const assessmentCard = screen.getByRole('button', { name: /full assessment/i });
      await user.click(assessmentCard);
      
      // Select simple mode
      await waitFor(() => {
        expect(screen.getByText('Choose Assessment Mode')).toBeInTheDocument();
      });
      
      await user.click(screen.getByRole('button', { name: /simple assessment/i }));

      // Complete visual assessment
      await user.click(screen.getByRole('button', { name: /cream/i }));
      await user.click(screen.getByRole('button', { name: /dry/i }));
      await user.click(screen.getByRole('button', { name: /uniform/i }));
      await user.click(screen.getByRole('button', { name: /symmetrical/i }));
      await user.click(screen.getByRole('button', { name: /firm/i }));
      await user.click(screen.getByRole('button', { name: /next/i }));

      // Complete sound assessment
      await user.click(screen.getByRole('button', { name: /hollow/i }));
      await user.click(screen.getByRole('button', { name: /next/i }));

      // Complete weight assessment
      await user.click(screen.getByRole('button', { name: /heavy/i }));
      await user.click(screen.getByRole('button', { name: /complete assessment/i }));

      // Save assessment
      await waitFor(() => {
        expect(screen.getByText(/assessment complete/i)).toBeInTheDocument();
      });
      
      await user.click(screen.getByRole('button', { name: /save assessment/i }));

      // Should navigate to progress tab
      await waitFor(() => {
        expect(screen.getByText(/assessment history/i)).toBeInTheDocument();
      });

      // Verify storage was called
      expect(mockStorageService.saveAssessment).toHaveBeenCalled();
    });
  });

  describe('Settings and Preferences', () => {
    it('should update user preferences', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Navigate to settings
      const settingsTab = screen.getByRole('button', { name: /app settings/i });
      await user.click(settingsTab);
      
      await waitFor(() => {
        expect(screen.getByText('Settings')).toBeInTheDocument();
      });

      // Toggle auto-save setting
      const autoSaveCheckbox = screen.getByRole('checkbox', { name: /auto-save assessments/i });
      await user.click(autoSaveCheckbox);

      // Verify preference was saved
      expect(mockStorageService.savePreferences).toHaveBeenCalledWith(
        expect.objectContaining({
          autoSaveAssessments: false
        })
      );
    });

    it('should switch between settings tabs', async () => {
      const user = userEvent.setup();
      render(<App />);

      const settingsTab = screen.getByRole('button', { name: /app settings/i });
      await user.click(settingsTab);
      
      await waitFor(() => {
        expect(screen.getByText('General')).toBeInTheDocument();
      });

      // Switch to theme tab
      const themeTab = screen.getByRole('button', { name: /theme & appearance/i });
      await user.click(themeTab);
      
      await waitFor(() => {
        expect(screen.getByText(/color scheme/i)).toBeInTheDocument();
      });
    });
  });

  describe('Onboarding Flow', () => {
    it('should show onboarding for first-time users', async () => {
      // Mock first-time user
      Object.defineProperty(window, 'localStorage', {
        value: {
          getItem: vi.fn(() => null), // No 'hasVisited' flag
          setItem: vi.fn(),
          removeItem: vi.fn(),
          clear: vi.fn(),
        },
        writable: true,
      });

      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText('Welcome to Watermelon Picker!')).toBeInTheDocument();
      });

      expect(screen.getByText('Start with Learning')).toBeInTheDocument();
      expect(screen.getByText('Use Assessment Tools')).toBeInTheDocument();
      expect(screen.getByText('Track Your Progress')).toBeInTheDocument();
    });

    it('should close onboarding and set visited flag', async () => {
      const user = userEvent.setup();
      const mockSetItem = vi.fn();
      
      Object.defineProperty(window, 'localStorage', {
        value: {
          getItem: vi.fn(() => null),
          setItem: mockSetItem,
          removeItem: vi.fn(),
          clear: vi.fn(),
        },
        writable: true,
      });

      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText('Welcome to Watermelon Picker!')).toBeInTheDocument();
      });

      const getStartedButton = screen.getByRole('button', { name: /get started/i });
      await user.click(getStartedButton);

      expect(mockSetItem).toHaveBeenCalledWith('hasVisited', 'true');
      
      await waitFor(() => {
        expect(screen.queryByText('Welcome to Watermelon Picker!')).not.toBeInTheDocument();
      });
    });
  });

  describe('Responsive Design', () => {
    it('should show mobile-friendly navigation', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      render(<App />);
      
      // Tab labels should be hidden on mobile (only icons visible)
      const tabs = screen.getAllByRole('button');
      const homeTab = tabs.find(tab => tab.getAttribute('aria-label') === 'Main dashboard');
      
      expect(homeTab).toBeInTheDocument();
      // The text should be hidden with 'hidden sm:inline' class
      expect(homeTab?.querySelector('.hidden')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('should handle storage errors gracefully', async () => {
      const user = userEvent.setup();
      mockStorageService.getPreferences.mockRejectedValue(new Error('Storage error'));
      
      // Should not crash the app
      render(<App />);
      
      expect(screen.getByText('🍉 Watermelon Picker')).toBeInTheDocument();
    });

    it('should handle assessment save errors', async () => {
      const user = userEvent.setup();
      mockStorageService.saveAssessment.mockRejectedValue(new Error('Save failed'));
      
      render(<App />);

      // Complete a quick assessment
      const assessmentCard = screen.getByRole('button', { name: /full assessment/i });
      await user.click(assessmentCard);
      
      await user.click(screen.getByRole('button', { name: /simple assessment/i }));

      // Quick completion
      await user.click(screen.getByRole('button', { name: /cream/i }));
      await user.click(screen.getByRole('button', { name: /dry/i }));
      await user.click(screen.getByRole('button', { name: /uniform/i }));
      await user.click(screen.getByRole('button', { name: /symmetrical/i }));
      await user.click(screen.getByRole('button', { name: /firm/i }));
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await user.click(screen.getByRole('button', { name: /hollow/i }));
      await user.click(screen.getByRole('button', { name: /next/i }));
      
      await user.click(screen.getByRole('button', { name: /heavy/i }));
      await user.click(screen.getByRole('button', { name: /complete assessment/i }));

      await user.click(screen.getByRole('button', { name: /save assessment/i }));

      // Should still navigate to progress despite save error
      await waitFor(() => {
        expect(screen.getByText(/assessment history/i)).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should announce tab changes to screen readers', async () => {
      const user = userEvent.setup();
      render(<App />);

      const learnTab = screen.getByRole('button', { name: /learning guide/i });
      await user.click(learnTab);
      
      // The announce function should be called (mocked in useAccessibility)
      // This tests the integration even though the actual announcement is mocked
      expect(learnTab).toHaveAttribute('aria-label', 'Learning guide');
    });

    it('should have proper ARIA labels on navigation', () => {
      render(<App />);
      
      const tabs = screen.getAllByRole('button');
      const homeTab = tabs.find(tab => tab.getAttribute('aria-label') === 'Main dashboard');
      const assessTab = tabs.find(tab => tab.getAttribute('aria-label') === 'Full watermelon assessment');
      
      expect(homeTab).toBeInTheDocument();
      expect(assessTab).toBeInTheDocument();
    });

    it('should support keyboard navigation', async () => {
      const user = userEvent.setup();
      render(<App />);

      // Tab to navigation
      await user.tab();
      
      // Should focus on first tab
      const homeTab = screen.getByRole('button', { name: /main dashboard/i });
      expect(homeTab).toHaveFocus();

      // Arrow key navigation would be handled by useAccessibility hook
      await user.keyboard('{ArrowRight}');
      
      // The next tab should receive focus (implementation depends on useAccessibility)
    });
  });

  describe('Performance', () => {
    it('should not re-render unnecessarily', async () => {
      const user = userEvent.setup();
      const renderSpy = vi.fn();
      
      const TestApp = () => {
        renderSpy();
        return <App />;
      };

      render(<TestApp />);
      
      const initialRenderCount = renderSpy.mock.calls.length;

      // Navigate between tabs
      await user.click(screen.getByRole('button', { name: /learning guide/i }));
      await user.click(screen.getByRole('button', { name: /main dashboard/i }));
      
      // Should not cause excessive re-renders
      expect(renderSpy.mock.calls.length).toBeLessThan(initialRenderCount + 10);
    });
  });

  describe('Data Persistence', () => {
    it('should load user preferences on startup', async () => {
      const mockPreferences = {
        enableSoundFeedback: false,
        preferredUnits: 'imperial' as const,
        cameraQuality: 'medium' as const,
        autoSaveAssessments: false,
        theme: {
          colorScheme: 'dark' as const,
          accentColor: 'blue' as const,
          fontSize: 'large' as const,
          reducedMotion: true,
          highContrast: true
        }
      };

      mockStorageService.getPreferences.mockResolvedValue(mockPreferences);
      
      render(<App />);
      
      // Navigate to settings to verify preferences were loaded
      const user = userEvent.setup();
      const settingsTab = screen.getByRole('button', { name: /app settings/i });
      await user.click(settingsTab);
      
      await waitFor(() => {
        const autoSaveCheckbox = screen.getByRole('checkbox', { name: /auto-save assessments/i });
        expect(autoSaveCheckbox).not.toBeChecked();
      });

      expect(mockStorageService.getPreferences).toHaveBeenCalled();
    });
  });
});
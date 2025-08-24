import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../../App';

// Mock all the complex components to focus on navigation
vi.mock('../../components/assessment/AssessmentWorkflow', () => ({
  AssessmentWorkflow: () => <div data-testid="assessment-workflow">Assessment Workflow</div>
}));

vi.mock('../../components/educational/EducationalGuide', () => ({
  EducationalGuide: () => <div data-testid="educational-guide">Educational Guide</div>
}));

vi.mock('../../components/camera/CameraWorkflow', () => ({
  CameraWorkflow: () => <div data-testid="camera-workflow">Camera Workflow</div>
}));

vi.mock('../../components/sound/SoundWorkflow', () => ({
  SoundWorkflow: () => <div data-testid="sound-workflow">Sound Workflow</div>
}));

vi.mock('../../components/weight/WeightWorkflow', () => ({
  WeightWorkflow: () => <div data-testid="weight-workflow">Weight Workflow</div>
}));

vi.mock('../../components/progress/ProgressDashboard', () => ({
  ProgressDashboard: () => <div data-testid="progress-dashboard">Progress Dashboard</div>
}));

vi.mock('../../components/help/HelpSection', () => ({
  HelpSection: () => <div data-testid="help-section">Help Section</div>
}));

vi.mock('../../components/pwa/OfflineIndicator', () => ({
  OfflineIndicator: () => <div data-testid="offline-indicator">Offline Indicator</div>
}));

vi.mock('../../hooks/useAccessibility', () => ({
  useAccessibility: () => ({
    announce: vi.fn(),
    containerRef: { current: null },
    focusFirst: vi.fn(),
    focusLast: vi.fn(),
    trapFocusInContainer: vi.fn(),
    releaseFocusTrap: vi.fn(),
    handleArrowNavigation: vi.fn(),
    handleActivation: vi.fn(),
    generateId: vi.fn(),
    setupDescribedBy: vi.fn(),
    setupLabelledBy: vi.fn(),
    prefersReducedMotion: vi.fn(),
    getAnimationClass: vi.fn(),
    enhanceTouchTarget: vi.fn(),
    checkTouchTargetSize: vi.fn(),
    focusTrapped: false
  })
}));

vi.mock('../../services/storage', () => ({
  storageService: {
    getPreferences: vi.fn().mockResolvedValue(null),
    savePreferences: vi.fn().mockResolvedValue(undefined),
    saveAssessment: vi.fn().mockResolvedValue(undefined)
  }
}));

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('Main Navigation and User Interface', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  it('renders the main header with app title', () => {
    render(<App />);
    
    expect(screen.getAllByText('🍉 Watermelon Picker')).toHaveLength(2); // Header and home page
    expect(screen.getByText('AI-powered watermelon selection')).toBeInTheDocument();
  });

  it('displays all navigation tabs', () => {
    render(<App />);
    
    // Check that navigation exists
    const nav = screen.getByRole('navigation');
    expect(nav).toBeInTheDocument();
    
    // Check for specific tab buttons by their visible text in navigation
    const navButtons = nav.querySelectorAll('button');
    expect(navButtons).toHaveLength(9); // 9 tabs total
  });

  it('shows home content by default', () => {
    render(<App />);
    
    expect(screen.getByText(/Find the sweetest watermelons with confidence/)).toBeInTheDocument();
    expect(screen.getByText('Full Assessment')).toBeInTheDocument();
    expect(screen.getByText('Visual Check')).toBeInTheDocument();
    expect(screen.getByText('Sound Test')).toBeInTheDocument();
    expect(screen.getByText('Weight Check')).toBeInTheDocument();
  });

  it('navigates to different tabs when clicked', async () => {
    render(<App />);
    
    // Navigate to Assessment tab
    fireEvent.click(screen.getByRole('button', { name: /full watermelon assessment/i }));
    await waitFor(() => {
      expect(screen.getByTestId('assessment-workflow')).toBeInTheDocument();
    });

    // Navigate to Learn tab
    fireEvent.click(screen.getByRole('button', { name: /learning guide/i }));
    await waitFor(() => {
      expect(screen.getByTestId('educational-guide')).toBeInTheDocument();
    });

    // Navigate to Help tab
    fireEvent.click(screen.getByRole('button', { name: /help and faq/i }));
    await waitFor(() => {
      expect(screen.getByTestId('help-section')).toBeInTheDocument();
    });
  });

  it('shows active tab styling', async () => {
    render(<App />);
    
    const homeTab = screen.getByText('Home').closest('button');
    expect(homeTab).toHaveClass('text-green-600', 'border-green-600', 'bg-green-50');
    
    // Click on Settings tab
    fireEvent.click(screen.getByRole('button', { name: /app settings/i }));
    
    await waitFor(() => {
      const settingsTab = screen.getByRole('button', { name: /app settings/i });
      expect(settingsTab).toHaveClass('text-green-600', 'border-green-600', 'bg-green-50');
    });
  });

  it('displays quick action cards on home page', () => {
    render(<App />);
    
    expect(screen.getByText('Full Assessment')).toBeInTheDocument();
    expect(screen.getByText('Complete evaluation using all methods')).toBeInTheDocument();
    expect(screen.getByText('Visual Check')).toBeInTheDocument();
    expect(screen.getByText('Camera-based appearance analysis')).toBeInTheDocument();
    expect(screen.getByText('Sound Test')).toBeInTheDocument();
    expect(screen.getByText('Audio analysis for ripeness')).toBeInTheDocument();
  });

  it('navigates when quick action cards are clicked', async () => {
    render(<App />);
    
    // Click on Visual Check card
    fireEvent.click(screen.getByText('Visual Check'));
    
    await waitFor(() => {
      expect(screen.getByTestId('camera-workflow')).toBeInTheDocument();
    });
  });

  it('shows onboarding modal for first-time users', async () => {
    localStorageMock.getItem.mockReturnValue(null); // First time user
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText('Welcome to Watermelon Picker!')).toBeInTheDocument();
      expect(screen.getByText('Your AI-powered assistant for finding the perfect watermelon')).toBeInTheDocument();
    });
  });

  it('closes onboarding modal when get started is clicked', async () => {
    localStorageMock.getItem.mockReturnValue(null);
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText('Welcome to Watermelon Picker!')).toBeInTheDocument();
    });
    
    fireEvent.click(screen.getByText('Get Started'));
    
    await waitFor(() => {
      expect(screen.queryByText('Welcome to Watermelon Picker!')).not.toBeInTheDocument();
    });
  });

  it('does not show onboarding for returning users', () => {
    localStorageMock.getItem.mockReturnValue('true'); // Returning user
    
    render(<App />);
    
    expect(screen.queryByText('Welcome to Watermelon Picker!')).not.toBeInTheDocument();
  });

  it('displays settings with general and theme tabs', async () => {
    render(<App />);
    
    fireEvent.click(screen.getByRole('button', { name: /app settings/i }));
    
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /settings/i })).toBeInTheDocument();
      expect(screen.getByText('General')).toBeInTheDocument();
      expect(screen.getByText('Theme & Appearance')).toBeInTheDocument();
    });
  });

  it('switches between settings tabs', async () => {
    render(<App />);
    
    fireEvent.click(screen.getByRole('button', { name: /app settings/i }));
    
    await waitFor(() => {
      expect(screen.getByText('Assessment Preferences')).toBeInTheDocument();
    });
    
    // Switch to theme tab
    fireEvent.click(screen.getByText('Theme & Appearance'));
    
    await waitFor(() => {
      expect(screen.getByText('Color Scheme')).toBeInTheDocument();
      expect(screen.getByText('Accent Color')).toBeInTheDocument();
    });
  });

  it('has proper accessibility attributes for navigation', () => {
    render(<App />);
    
    const tabs = screen.getAllByRole('button').filter(button => 
      ['Home', 'Assess', 'Camera', 'Sound', 'Weight', 'Learn', 'Progress', 'Help', 'Settings'].includes(button.textContent || '')
    );
    
    tabs.forEach(tab => {
      expect(tab).toHaveAttribute('aria-label');
    });
  });

  it('maintains responsive design with tab overflow handling', () => {
    render(<App />);
    
    const tabContainer = screen.getByRole('navigation').querySelector('.overflow-x-auto');
    expect(tabContainer).toBeInTheDocument();
    expect(tabContainer).toHaveClass('scrollbar-hide');
  });

  it('shows offline indicator', () => {
    render(<App />);
    
    expect(screen.getByTestId('offline-indicator')).toBeInTheDocument();
  });

  it('displays how it works section on home page', () => {
    render(<App />);
    
    expect(screen.getByText('How It Works')).toBeInTheDocument();
    expect(screen.getByText('Look')).toBeInTheDocument();
    expect(screen.getByText('Listen')).toBeInTheDocument();
    expect(screen.getByText('Feel')).toBeInTheDocument();
  });

  it('shows first-time user welcome message', () => {
    localStorageMock.getItem.mockReturnValue(null);
    
    render(<App />);
    
    expect(screen.getByText(/Welcome! Start with the/)).toBeInTheDocument();
    expect(screen.getByText(/tab to understand watermelon selection/)).toBeInTheDocument();
    expect(screen.getByText(/tool to evaluate watermelons/)).toBeInTheDocument();
  });
});
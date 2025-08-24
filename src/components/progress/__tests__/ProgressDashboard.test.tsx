import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ProgressDashboard } from '../ProgressDashboard';
import { AssessmentHistoryService } from '../../../services/assessmentHistory';

// Mock the assessment history service
vi.mock('../../../services/assessmentHistory', () => ({
  AssessmentHistoryService: vi.fn().mockImplementation(() => ({
    getAccuracyStatistics: vi.fn(),
    getAssessments: vi.fn(),
    updateAssessmentTaste: vi.fn(),
    deleteAssessment: vi.fn(),
    exportAssessments: vi.fn()
  }))
}));

const mockAssessmentHistoryService = AssessmentHistoryService as any;

describe('ProgressDashboard', () => {
  let mockService: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockService = new mockAssessmentHistoryService();
    mockAssessmentHistoryService.mockImplementation(() => mockService);
  });

  it('should render loading state initially', () => {
    mockService.getAccuracyStatistics.mockImplementation(() => new Promise(() => {}));
    mockService.getAssessments.mockImplementation(() => new Promise(() => {}));

    render(<ProgressDashboard />);

    expect(screen.getByTestId('loading') || document.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('should render progress stats and assessments when data loads', async () => {
    const mockStats = {
      totalAssessments: 10,
      averageScore: 75,
      accuracyRate: 80,
      improvementTrend: 5,
      bestScore: 95,
      recentAssessments: 3
    };

    const mockAssessments = [
      {
        id: '1',
        timestamp: new Date(),
        visualScore: 80,
        soundScore: 70,
        weightScore: 85,
        overallScore: 78,
        recommendation: 'buy' as const,
        notes: 'Good watermelon'
      }
    ];

    mockService.getAccuracyStatistics.mockResolvedValue(mockStats);
    mockService.getAssessments.mockResolvedValue(mockAssessments);

    render(<ProgressDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Your Progress')).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument(); // Total assessments
      expect(screen.getByText('75/100')).toBeInTheDocument(); // Average score
      expect(screen.getByText('Recent Assessments')).toBeInTheDocument();
    });
  });

  it('should render empty state when no assessments exist', async () => {
    const mockStats = {
      totalAssessments: 0,
      averageScore: 0,
      accuracyRate: 0,
      improvementTrend: 0,
      bestScore: 0,
      recentAssessments: 0
    };

    mockService.getAccuracyStatistics.mockResolvedValue(mockStats);
    mockService.getAssessments.mockResolvedValue([]);

    render(<ProgressDashboard />);

    await waitFor(() => {
      expect(screen.getByText('No assessments yet')).toBeInTheDocument();
      expect(screen.getByText('Start assessing watermelons to track your progress!')).toBeInTheDocument();
    });
  });

  it('should handle export data functionality', async () => {
    const mockStats = {
      totalAssessments: 1,
      averageScore: 75,
      accuracyRate: 80,
      improvementTrend: 5,
      bestScore: 95,
      recentAssessments: 1
    };

    const mockAssessments = [];
    const mockExportData = JSON.stringify([{ id: '1', score: 75 }]);

    mockService.getAccuracyStatistics.mockResolvedValue(mockStats);
    mockService.getAssessments.mockResolvedValue(mockAssessments);
    mockService.exportAssessments.mockResolvedValue(mockExportData);

    // Mock URL.createObjectURL and related functions
    global.URL.createObjectURL = vi.fn(() => 'mock-url');
    global.URL.revokeObjectURL = vi.fn();
    
    // Mock document.createElement and appendChild
    const mockAnchor = {
      href: '',
      download: '',
      click: vi.fn()
    };
    vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor as any);
    vi.spyOn(document.body, 'appendChild').mockImplementation(() => mockAnchor as any);
    vi.spyOn(document.body, 'removeChild').mockImplementation(() => mockAnchor as any);

    render(<ProgressDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Export Data')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Export Data'));

    await waitFor(() => {
      expect(mockService.exportAssessments).toHaveBeenCalled();
      expect(mockAnchor.click).toHaveBeenCalled();
    });
  });

  it('should handle taste feedback submission', async () => {
    const mockStats = {
      totalAssessments: 1,
      averageScore: 75,
      accuracyRate: 80,
      improvementTrend: 5,
      bestScore: 95,
      recentAssessments: 1
    };

    const mockAssessments = [
      {
        id: '1',
        timestamp: new Date(),
        visualScore: 80,
        soundScore: 70,
        weightScore: 85,
        overallScore: 78,
        recommendation: 'buy' as const
      }
    ];

    mockService.getAccuracyStatistics.mockResolvedValue(mockStats);
    mockService.getAssessments.mockResolvedValue(mockAssessments);
    mockService.updateAssessmentTaste.mockResolvedValue(undefined);

    render(<ProgressDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Add Taste Feedback')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Add Taste Feedback'));

    await waitFor(() => {
      expect(screen.getByText('How did it taste?')).toBeInTheDocument();
    });

    // Click on rating 8
    fireEvent.click(screen.getByText('8'));
    fireEvent.click(screen.getByText('Save Feedback'));

    await waitFor(() => {
      expect(mockService.updateAssessmentTaste).toHaveBeenCalledWith('1', 8);
    });
  });

  it('should handle assessment deletion', async () => {
    const mockStats = {
      totalAssessments: 1,
      averageScore: 75,
      accuracyRate: 80,
      improvementTrend: 5,
      bestScore: 95,
      recentAssessments: 1
    };

    const mockAssessments = [
      {
        id: '1',
        timestamp: new Date(),
        visualScore: 80,
        soundScore: 70,
        weightScore: 85,
        overallScore: 78,
        recommendation: 'buy' as const
      }
    ];

    mockService.getAccuracyStatistics.mockResolvedValue(mockStats);
    mockService.getAssessments.mockResolvedValue(mockAssessments);
    mockService.deleteAssessment.mockResolvedValue(undefined);

    render(<ProgressDashboard />);

    await waitFor(() => {
      expect(screen.getByText('78/100')).toBeInTheDocument();
    });

    // Expand the assessment to see delete button
    const expandButton = screen.getByRole('button', { name: /expand/i }) || 
                        document.querySelector('[data-testid="expand-button"]') ||
                        screen.getAllByRole('button').find(btn => btn.querySelector('svg'));
    
    if (expandButton) {
      fireEvent.click(expandButton);

      await waitFor(() => {
        const deleteButton = screen.getByText('Delete');
        fireEvent.click(deleteButton);
      });

      await waitFor(() => {
        expect(mockService.deleteAssessment).toHaveBeenCalledWith('1');
      });
    }
  });

  it('should handle error states', async () => {
    mockService.getAccuracyStatistics.mockRejectedValue(new Error('Failed to load'));
    mockService.getAssessments.mockRejectedValue(new Error('Failed to load'));

    render(<ProgressDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Failed to load progress data')).toBeInTheDocument();
      expect(screen.getByText('Try Again')).toBeInTheDocument();
    });
  });

  it('should retry loading data when try again is clicked', async () => {
    mockService.getAccuracyStatistics
      .mockRejectedValueOnce(new Error('Failed to load'))
      .mockResolvedValue({
        totalAssessments: 0,
        averageScore: 0,
        accuracyRate: 0,
        improvementTrend: 0,
        bestScore: 0,
        recentAssessments: 0
      });
    
    mockService.getAssessments
      .mockRejectedValueOnce(new Error('Failed to load'))
      .mockResolvedValue([]);

    render(<ProgressDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Try Again')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Try Again'));

    await waitFor(() => {
      expect(screen.getByText('Your Progress')).toBeInTheDocument();
    });
  });
});
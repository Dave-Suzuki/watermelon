import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { WeightWorkflow } from '../WeightWorkflow';
import { weightService } from '../../../services/weightService';

// Mock the weight service
vi.mock('../../../services/weightService', () => ({
  weightService: {
    requestMotionPermission: vi.fn(),
    startWeightDetection: vi.fn(),
    analyzeWeightComparison: vi.fn(),
    addManualWeightComparison: vi.fn(),
    getComparedWatermelons: vi.fn(),
    clearComparisons: vi.fn()
  }
}));

const mockWeightService = weightService as any;

describe('WeightWorkflow', () => {
  const mockOnComplete = vi.fn();
  const mockOnError = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockWeightService.requestMotionPermission.mockResolvedValue(true);
    mockWeightService.getComparedWatermelons.mockReturnValue([]);
  });

  it('should render instructions initially when permission is granted', async () => {
    render(<WeightWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Weight Comparison')).toBeInTheDocument();
      expect(screen.getByText('Start Weight Detection')).toBeInTheDocument();
    });
  });

  it('should show manual mode when motion permission is denied', async () => {
    mockWeightService.requestMotionPermission.mockResolvedValue(false);

    render(<WeightWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Motion Detection Unavailable')).toBeInTheDocument();
      expect(screen.getByText('Use Manual Comparison')).toBeInTheDocument();
    });
  });

  it('should start weight detection when start button is clicked', async () => {
    const mockWatermelon = {
      id: 'watermelon-1',
      timestamp: new Date(),
      relativeWeight: 7.5,
      estimatedSize: 'medium' as const,
      rank: 1
    };

    const mockAnalysisResult = {
      relativeWeight: 'heavy' as const,
      comparisonCount: 1,
      sizeToWeightRatio: 3.75,
      score: 85,
      confidence: 0.5,
      recommendation: 'Great choice! This watermelon feels heavy.',
      rankings: [mockWatermelon]
    };

    mockWeightService.startWeightDetection.mockResolvedValue(mockWatermelon);
    mockWeightService.analyzeWeightComparison.mockReturnValue(mockAnalysisResult);
    mockWeightService.getComparedWatermelons.mockReturnValue([mockWatermelon]);

    render(<WeightWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Start Weight Detection')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Start Weight Detection'));

    await waitFor(() => {
      expect(mockWeightService.startWeightDetection).toHaveBeenCalled();
      expect(screen.getByText('Detecting Weight')).toBeInTheDocument();
    });
  });

  it('should handle weight detection errors gracefully', async () => {
    mockWeightService.startWeightDetection.mockRejectedValue(new Error('Detection failed'));

    render(<WeightWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Start Weight Detection')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Start Weight Detection'));

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('Weight detection failed: Error: Detection failed');
    });
  });

  it('should complete analysis and show results', async () => {
    const mockWatermelon = {
      id: 'watermelon-1',
      timestamp: new Date(),
      relativeWeight: 8.0,
      estimatedSize: 'large' as const,
      rank: 1
    };

    const mockAnalysisResult = {
      relativeWeight: 'heavy' as const,
      comparisonCount: 1,
      sizeToWeightRatio: 4.0,
      score: 90,
      confidence: 0.5,
      recommendation: 'Excellent! This is the heaviest watermelon.',
      rankings: [mockWatermelon]
    };

    mockWeightService.startWeightDetection.mockResolvedValue(mockWatermelon);
    mockWeightService.analyzeWeightComparison.mockReturnValue(mockAnalysisResult);
    mockWeightService.getComparedWatermelons.mockReturnValue([mockWatermelon]);

    render(<WeightWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Start Weight Detection')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Start Weight Detection'));

    await waitFor(() => {
      expect(screen.getByText('Weight Analysis Complete')).toBeInTheDocument();
      expect(screen.getByText('90/100')).toBeInTheDocument();
      expect(mockOnComplete).toHaveBeenCalledWith(mockAnalysisResult);
    });
  });

  it('should allow switching to manual mode', async () => {
    render(<WeightWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Use Manual Comparison Instead')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Use Manual Comparison Instead'));

    await waitFor(() => {
      expect(screen.getByText('Manual Weight Comparison')).toBeInTheDocument();
      expect(screen.getByText('How heavy does this watermelon feel?')).toBeInTheDocument();
    });
  });

  it('should handle manual weight comparison', async () => {
    const mockWatermelon = {
      id: 'watermelon-1',
      timestamp: new Date(),
      relativeWeight: 9,
      estimatedSize: 'large' as const,
      rank: 1
    };

    const mockAnalysisResult = {
      relativeWeight: 'heavy' as const,
      comparisonCount: 1,
      sizeToWeightRatio: 4.5,
      score: 95,
      confidence: 0.33,
      recommendation: 'Excellent choice! This watermelon feels heavy.',
      rankings: [mockWatermelon]
    };

    mockWeightService.requestMotionPermission.mockResolvedValue(false);
    mockWeightService.addManualWeightComparison.mockReturnValue(mockWatermelon);
    mockWeightService.analyzeWeightComparison.mockReturnValue(mockAnalysisResult);
    mockWeightService.getComparedWatermelons.mockReturnValue([mockWatermelon]);

    render(<WeightWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Use Manual Comparison')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Use Manual Comparison'));

    await waitFor(() => {
      expect(screen.getByText('Manual Weight Comparison')).toBeInTheDocument();
    });

    // Find and click the Heavy button
    const heavyButton = screen.getByRole('button', { name: /Heavy/i });
    fireEvent.click(heavyButton);

    await waitFor(() => {
      expect(mockWeightService.addManualWeightComparison).toHaveBeenCalledWith('heavy');
      expect(screen.getByText('Weight Analysis Complete')).toBeInTheDocument();
      expect(mockOnComplete).toHaveBeenCalledWith(mockAnalysisResult);
    });
  });

  it('should allow comparing another watermelon', async () => {
    const mockWatermelon = {
      id: 'watermelon-1',
      timestamp: new Date(),
      relativeWeight: 7.0,
      estimatedSize: 'medium' as const,
      rank: 1
    };

    const mockAnalysisResult = {
      relativeWeight: 'medium' as const,
      comparisonCount: 1,
      sizeToWeightRatio: 3.5,
      score: 70,
      confidence: 0.33,
      recommendation: 'Good choice!',
      rankings: [mockWatermelon]
    };

    mockWeightService.startWeightDetection.mockResolvedValue(mockWatermelon);
    mockWeightService.analyzeWeightComparison.mockReturnValue(mockAnalysisResult);
    mockWeightService.getComparedWatermelons.mockReturnValue([mockWatermelon]);

    render(<WeightWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    // Complete one analysis
    await waitFor(() => {
      fireEvent.click(screen.getByText('Start Weight Detection'));
    });

    await waitFor(() => {
      expect(screen.getByText('Compare Another Watermelon')).toBeInTheDocument();
    });

    // Compare another
    fireEvent.click(screen.getByText('Compare Another Watermelon'));

    await waitFor(() => {
      expect(screen.getByText('Weight Comparison')).toBeInTheDocument();
    });
  });

  it('should allow starting over', async () => {
    const mockWatermelon = {
      id: 'watermelon-1',
      timestamp: new Date(),
      relativeWeight: 6.0,
      estimatedSize: 'medium' as const,
      rank: 1
    };

    const mockAnalysisResult = {
      relativeWeight: 'medium' as const,
      comparisonCount: 1,
      sizeToWeightRatio: 3.0,
      score: 60,
      confidence: 0.33,
      recommendation: 'Decent choice.',
      rankings: [mockWatermelon]
    };

    mockWeightService.startWeightDetection.mockResolvedValue(mockWatermelon);
    mockWeightService.analyzeWeightComparison.mockReturnValue(mockAnalysisResult);
    mockWeightService.getComparedWatermelons.mockReturnValue([mockWatermelon]);

    render(<WeightWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    // Complete one analysis
    await waitFor(() => {
      fireEvent.click(screen.getByText('Start Weight Detection'));
    });

    await waitFor(() => {
      expect(screen.getByText('Start Over (Clear All)')).toBeInTheDocument();
    });

    // Start over
    fireEvent.click(screen.getByText('Start Over (Clear All)'));

    await waitFor(() => {
      expect(mockWeightService.clearComparisons).toHaveBeenCalled();
      expect(screen.getByText('Weight Comparison')).toBeInTheDocument();
    });
  });
});
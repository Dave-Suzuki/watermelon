import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WeightAnalysisResults } from '../WeightAnalysisResults';
import { WeightAnalysisResult } from '../../../types/weight';

describe('WeightAnalysisResults', () => {
  const mockOnCompareAnother = vi.fn();
  const mockOnStartOver = vi.fn();

  const createMockResult = (overrides: Partial<WeightAnalysisResult> = {}): WeightAnalysisResult => ({
    relativeWeight: 'heavy',
    comparisonCount: 3,
    sizeToWeightRatio: 4.5,
    score: 85,
    confidence: 0.8,
    recommendation: 'Excellent! This is the heaviest watermelon you\'ve tested.',
    rankings: [
      {
        id: 'watermelon-1',
        timestamp: new Date('2024-01-01T10:00:00Z'),
        relativeWeight: 9,
        estimatedSize: 'large',
        rank: 1
      },
      {
        id: 'watermelon-2',
        timestamp: new Date('2024-01-01T10:05:00Z'),
        relativeWeight: 6,
        estimatedSize: 'medium',
        rank: 2
      },
      {
        id: 'watermelon-3',
        timestamp: new Date('2024-01-01T10:10:00Z'),
        relativeWeight: 3,
        estimatedSize: 'small',
        rank: 3
      }
    ],
    ...overrides
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render high score results with green styling', () => {
    const result = createMockResult({ score: 90 });
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    expect(screen.getByText('90/100')).toBeInTheDocument();
    expect(screen.getByText('Weight Analysis Complete')).toBeInTheDocument();
    expect(screen.getByText('Confidence: 80%')).toBeInTheDocument();
    
    // Check for green styling indicators
    const scoreElement = screen.getByText('90/100');
    expect(scoreElement).toHaveClass('text-green-600');
  });

  it('should render medium score results with yellow styling', () => {
    const result = createMockResult({ 
      score: 55, 
      confidence: 0.6,
      relativeWeight: 'medium',
      recommendation: 'Good choice! This watermelon ranks well.'
    });
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    expect(screen.getByText('55/100')).toBeInTheDocument();
    expect(screen.getByText('Confidence: 60%')).toBeInTheDocument();
    
    const scoreElement = screen.getByText('55/100');
    expect(scoreElement).toHaveClass('text-yellow-600');
  });

  it('should render low score results with red styling', () => {
    const result = createMockResult({ 
      score: 30, 
      confidence: 0.4,
      relativeWeight: 'light',
      recommendation: 'This watermelon feels light. Consider looking for a heavier option.'
    });
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    expect(screen.getByText('30/100')).toBeInTheDocument();
    expect(screen.getByText('Confidence: 40%')).toBeInTheDocument();
    
    const scoreElement = screen.getByText('30/100');
    expect(scoreElement).toHaveClass('text-red-600');
  });

  it('should display weight characteristics correctly', () => {
    const result = createMockResult({
      relativeWeight: 'heavy',
      comparisonCount: 5,
      sizeToWeightRatio: 3.8
    });
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    expect(screen.getByText('Heavy')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('3.8')).toBeInTheDocument();
  });

  it('should show appropriate weight icons', () => {
    const heavyResult = createMockResult({ relativeWeight: 'heavy' });
    const { rerender } = render(<WeightAnalysisResults result={heavyResult} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);
    expect(screen.getByText('Heavy')).toBeInTheDocument();

    const mediumResult = createMockResult({ relativeWeight: 'medium' });
    rerender(<WeightAnalysisResults result={mediumResult} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);
    expect(screen.getByText('Medium')).toBeInTheDocument();

    const lightResult = createMockResult({ relativeWeight: 'light' });
    rerender(<WeightAnalysisResults result={lightResult} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);
    expect(screen.getByText('Light')).toBeInTheDocument();
  });

  it('should display the recommendation message', () => {
    const result = createMockResult({
      recommendation: 'Great! This watermelon is the heaviest of the bunch.'
    });
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    expect(screen.getByText('Great! This watermelon is the heaviest of the bunch.')).toBeInTheDocument();
  });

  it('should render weight rankings when multiple watermelons compared', () => {
    const result = createMockResult();
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    expect(screen.getByText('Weight Rankings')).toBeInTheDocument();
    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(screen.getByText('#2')).toBeInTheDocument();
    expect(screen.getByText('#3')).toBeInTheDocument();
    expect(screen.getByText('Current')).toBeInTheDocument();
  });

  it('should not show rankings section for single watermelon', () => {
    const result = createMockResult({
      rankings: [
        {
          id: 'watermelon-1',
          timestamp: new Date(),
          relativeWeight: 7,
          estimatedSize: 'medium',
          rank: 1
        }
      ]
    });
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    expect(screen.queryByText('Weight Rankings')).not.toBeInTheDocument();
  });

  it('should call onCompareAnother when Compare Another button is clicked', () => {
    const result = createMockResult();
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    const compareButton = screen.getByText('Compare Another Watermelon');
    fireEvent.click(compareButton);

    expect(mockOnCompareAnother).toHaveBeenCalledTimes(1);
  });

  it('should call onStartOver when Start Over button is clicked', () => {
    const result = createMockResult();
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    const startOverButton = screen.getByText('Start Over (Clear All)');
    fireEvent.click(startOverButton);

    expect(mockOnStartOver).toHaveBeenCalledTimes(1);
  });

  it('should show educational tip', () => {
    const result = createMockResult();
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    expect(screen.getByText('Remember')).toBeInTheDocument();
    expect(screen.getByText(/The heaviest watermelon of similar size/)).toBeInTheDocument();
  });

  it('should display correct progress bar width based on score', () => {
    const result = createMockResult({ score: 75 });
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    const progressBar = document.querySelector('[style*="width: 75%"]');
    expect(progressBar).toBeInTheDocument();
  });

  it('should show appropriate ranking colors', () => {
    const result = createMockResult();
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    // First place should have yellow background (gold)
    const firstPlace = screen.getByText('#1');
    expect(firstPlace.parentElement).toHaveClass('bg-yellow-100', 'text-yellow-800');

    // Second place should have gray background (silver)
    const secondPlace = screen.getByText('#2');
    expect(secondPlace.parentElement).toHaveClass('bg-gray-100', 'text-gray-800');

    // Third place should have orange background (bronze)
    const thirdPlace = screen.getByText('#3');
    expect(thirdPlace.parentElement).toHaveClass('bg-orange-100', 'text-orange-800');
  });

  it('should highlight current watermelon in rankings', () => {
    const result = createMockResult();
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    // The last ranking should be highlighted as current
    const currentLabel = screen.getByText('Current');
    expect(currentLabel).toBeInTheDocument();
    expect(currentLabel.parentElement?.parentElement?.parentElement).toHaveClass('bg-purple-50', 'border-purple-200');
  });

  it('should limit rankings display to 5 items', () => {
    const manyRankings = Array.from({ length: 10 }, (_, i) => ({
      id: `watermelon-${i + 1}`,
      timestamp: new Date(),
      relativeWeight: 10 - i,
      estimatedSize: 'medium' as const,
      rank: i + 1
    }));

    const result = createMockResult({ rankings: manyRankings });
    render(<WeightAnalysisResults result={result} onCompareAnother={mockOnCompareAnother} onStartOver={mockOnStartOver} />);

    // Should only show first 5 rankings
    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(screen.getByText('#5')).toBeInTheDocument();
    expect(screen.queryByText('#6')).not.toBeInTheDocument();
  });
});
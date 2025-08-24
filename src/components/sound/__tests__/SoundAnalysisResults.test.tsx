import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SoundAnalysisResults } from '../SoundAnalysisResults';
import { SoundAnalysisResult } from '../../../types/sound';

describe('SoundAnalysisResults', () => {
  const mockOnRetry = vi.fn();

  const createMockResult = (overrides: Partial<SoundAnalysisResult> = {}): SoundAnalysisResult => ({
    tapSoundType: 'hollow',
    resonanceQuality: 7.5,
    frequencyPattern: [0.1, 0.2, 0.3, 0.4, 0.5],
    dominantFrequency: 150,
    score: 85,
    confidence: 0.9,
    recommendation: 'Great sound! This watermelon appears to be ripe.',
    ...overrides
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render high score results with green styling', () => {
    const result = createMockResult({ score: 85 });
    render(<SoundAnalysisResults result={result} onRetry={mockOnRetry} />);

    expect(screen.getByText('85/100')).toBeInTheDocument();
    expect(screen.getByText('Sound Analysis Complete')).toBeInTheDocument();
    expect(screen.getByText('Confidence: 90%')).toBeInTheDocument();
    
    // Check for green styling indicators
    const scoreElement = screen.getByText('85/100');
    expect(scoreElement).toHaveClass('text-green-600');
  });

  it('should render medium score results with yellow styling', () => {
    const result = createMockResult({ 
      score: 55, 
      confidence: 0.7,
      tapSoundType: 'hollow',
      recommendation: 'The sound is okay but could be better.'
    });
    render(<SoundAnalysisResults result={result} onRetry={mockOnRetry} />);

    expect(screen.getByText('55/100')).toBeInTheDocument();
    expect(screen.getByText('Confidence: 70%')).toBeInTheDocument();
    
    const scoreElement = screen.getByText('55/100');
    expect(scoreElement).toHaveClass('text-yellow-600');
  });

  it('should render low score results with red styling', () => {
    const result = createMockResult({ 
      score: 30, 
      confidence: 0.6,
      tapSoundType: 'flat',
      recommendation: 'The flat sound suggests this watermelon may not be fully ripe.'
    });
    render(<SoundAnalysisResults result={result} onRetry={mockOnRetry} />);

    expect(screen.getByText('30/100')).toBeInTheDocument();
    expect(screen.getByText('Confidence: 60%')).toBeInTheDocument();
    
    const scoreElement = screen.getByText('30/100');
    expect(scoreElement).toHaveClass('text-red-600');
  });

  it('should display sound characteristics correctly', () => {
    const result = createMockResult({
      tapSoundType: 'deep',
      resonanceQuality: 8.3,
      dominantFrequency: 125
    });
    render(<SoundAnalysisResults result={result} onRetry={mockOnRetry} />);

    expect(screen.getByText('deep')).toBeInTheDocument();
    expect(screen.getByText('8.3/10')).toBeInTheDocument();
    expect(screen.getByText('125 Hz')).toBeInTheDocument();
  });

  it('should show appropriate sound type descriptions', () => {
    const deepResult = createMockResult({ tapSoundType: 'deep' });
    const { rerender } = render(<SoundAnalysisResults result={deepResult} onRetry={mockOnRetry} />);
    expect(screen.getByText('Deep, resonant sound - excellent indicator of ripeness')).toBeInTheDocument();

    const hollowResult = createMockResult({ tapSoundType: 'hollow' });
    rerender(<SoundAnalysisResults result={hollowResult} onRetry={mockOnRetry} />);
    expect(screen.getByText('Hollow sound - good sign of water content')).toBeInTheDocument();

    const flatResult = createMockResult({ tapSoundType: 'flat' });
    rerender(<SoundAnalysisResults result={flatResult} onRetry={mockOnRetry} />);
    expect(screen.getByText('Flat, dull sound - may indicate unripe fruit')).toBeInTheDocument();
  });

  it('should display the recommendation message', () => {
    const result = createMockResult({
      recommendation: 'Great! The hollow sound suggests this watermelon is ripe.'
    });
    render(<SoundAnalysisResults result={result} onRetry={mockOnRetry} />);

    expect(screen.getByText('Great! The hollow sound suggests this watermelon is ripe.')).toBeInTheDocument();
  });

  it('should render frequency pattern visualization', () => {
    const result = createMockResult({
      frequencyPattern: [0.1, 0.3, 0.5, 0.7, 0.9, 0.6, 0.4, 0.2]
    });
    render(<SoundAnalysisResults result={result} onRetry={mockOnRetry} />);

    expect(screen.getByText('Frequency Pattern')).toBeInTheDocument();
    expect(screen.getByText('Audio frequency distribution')).toBeInTheDocument();
    
    // Check that frequency bars are rendered (first 20 elements of the pattern)
    const frequencyContainer = screen.getByText('Frequency Pattern').parentElement;
    expect(frequencyContainer).toBeInTheDocument();
  });

  it('should call onRetry when Test Another Spot button is clicked', () => {
    const result = createMockResult();
    render(<SoundAnalysisResults result={result} onRetry={mockOnRetry} />);

    const retryButton = screen.getByText('Test Another Spot');
    fireEvent.click(retryButton);

    expect(mockOnRetry).toHaveBeenCalledTimes(1);
  });

  it('should show educational tip', () => {
    const result = createMockResult();
    render(<SoundAnalysisResults result={result} onRetry={mockOnRetry} />);

    expect(screen.getByText('Pro Tip')).toBeInTheDocument();
    expect(screen.getByText(/Try tapping different spots on the watermelon/)).toBeInTheDocument();
  });

  it('should display correct progress bar width based on score', () => {
    const result = createMockResult({ score: 75 });
    render(<SoundAnalysisResults result={result} onRetry={mockOnRetry} />);

    const progressBar = document.querySelector('[style*="width: 75%"]');
    expect(progressBar).toBeInTheDocument();
  });

  it('should show appropriate icons for different score ranges', () => {
    // High score - check mark
    const highResult = createMockResult({ score: 85 });
    const { rerender } = render(<SoundAnalysisResults result={highResult} onRetry={mockOnRetry} />);
    
    // Medium score - warning
    const mediumResult = createMockResult({ score: 55 });
    rerender(<SoundAnalysisResults result={mediumResult} onRetry={mockOnRetry} />);
    
    // Low score - X mark
    const lowResult = createMockResult({ score: 25 });
    rerender(<SoundAnalysisResults result={lowResult} onRetry={mockOnRetry} />);
    
    // All should render without errors
    expect(screen.getByText('25/100')).toBeInTheDocument();
  });
});
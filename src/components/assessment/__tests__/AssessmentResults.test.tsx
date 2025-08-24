import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AssessmentResults } from '../AssessmentResults';
import { AssessmentResult } from '../../../types';

describe('AssessmentResults', () => {
  const mockOnSave = vi.fn();
  const mockOnRestart = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const excellentResult: AssessmentResult = {
    score: 85,
    recommendation: 'buy',
    explanation: 'This watermelon shows excellent indicators of ripeness and sweetness.'
  };

  const poorResult: AssessmentResult = {
    score: 45,
    recommendation: 'skip',
    explanation: 'This watermelon shows poor indicators of ripeness.'
  };

  const uncertainResult: AssessmentResult = {
    score: 70,
    recommendation: 'uncertain',
    explanation: 'This watermelon shows mixed indicators.'
  };

  it('should display excellent result with buy recommendation', () => {
    render(
      <AssessmentResults
        result={excellentResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('Assessment Complete')).toBeInTheDocument();
    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByText('Recommended to Buy')).toBeInTheDocument();
    expect(screen.getByText('✅')).toBeInTheDocument();
    expect(screen.getByText(excellentResult.explanation)).toBeInTheDocument();
  });

  it('should display poor result with skip recommendation', () => {
    render(
      <AssessmentResults
        result={poorResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('45')).toBeInTheDocument();
    expect(screen.getByText('Skip This Watermelon')).toBeInTheDocument();
    expect(screen.getByText('❌')).toBeInTheDocument();
    expect(screen.getByText(poorResult.explanation)).toBeInTheDocument();
  });

  it('should display uncertain result with warning', () => {
    render(
      <AssessmentResults
        result={uncertainResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('70')).toBeInTheDocument();
    expect(screen.getByText('Consider Your Preferences')).toBeInTheDocument();
    expect(screen.getByText('⚠️')).toBeInTheDocument();
  });

  it('should apply correct color classes based on score', () => {
    const { rerender } = render(
      <AssessmentResults
        result={excellentResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    // Excellent score should have green color
    expect(screen.getByText('85')).toHaveClass('text-green-600');

    rerender(
      <AssessmentResults
        result={uncertainResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    // Uncertain score should have yellow color
    expect(screen.getByText('70')).toHaveClass('text-yellow-600');

    rerender(
      <AssessmentResults
        result={poorResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    // Poor score should have red color
    expect(screen.getByText('45')).toHaveClass('text-red-600');
  });

  it('should show progress bar with correct width', () => {
    render(
      <AssessmentResults
        result={excellentResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    // Check if progress bar exists and has correct width
    const progressBars = document.querySelectorAll('[style*="width: 85%"]');
    expect(progressBars.length).toBeGreaterThan(0);
  });

  it('should call onSave when save button is clicked', () => {
    render(
      <AssessmentResults
        result={excellentResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    fireEvent.click(screen.getByText('Save Assessment'));

    expect(mockOnSave).toHaveBeenCalledTimes(1);
    expect(mockOnSave).toHaveBeenCalledWith(undefined);
  });

  it('should call onRestart when assess another button is clicked', () => {
    render(
      <AssessmentResults
        result={excellentResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    fireEvent.click(screen.getByText('Assess Another'));

    expect(mockOnRestart).toHaveBeenCalledTimes(1);
  });

  it('should call onCancel when done button is clicked', () => {
    render(
      <AssessmentResults
        result={excellentResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    fireEvent.click(screen.getByText('Done'));

    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  it('should not show done button when onCancel is not provided', () => {
    render(
      <AssessmentResults
        result={excellentResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
      />
    );

    expect(screen.queryByText('Done')).not.toBeInTheDocument();
  });

  it('should show notes input when add notes button is clicked', () => {
    render(
      <AssessmentResults
        result={excellentResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.queryByPlaceholderText('Add any additional observations...')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Add Notes'));

    expect(screen.getByPlaceholderText('Add any additional observations...')).toBeInTheDocument();
    expect(screen.queryByText('Add Notes')).not.toBeInTheDocument();
  });

  it('should save assessment with notes when notes are provided', () => {
    render(
      <AssessmentResults
        result={excellentResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    // Open notes section
    fireEvent.click(screen.getByText('Add Notes'));

    // Add notes
    const notesInput = screen.getByPlaceholderText('Add any additional observations...');
    fireEvent.change(notesInput, { target: { value: 'Perfect watermelon!' } });

    // Save assessment
    fireEvent.click(screen.getByText('Save Assessment'));

    expect(mockOnSave).toHaveBeenCalledWith('Perfect watermelon!');
  });

  it('should save assessment without notes when notes are empty', () => {
    render(
      <AssessmentResults
        result={excellentResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    // Open notes section
    fireEvent.click(screen.getByText('Add Notes'));

    // Leave notes empty and save
    fireEvent.click(screen.getByText('Save Assessment'));

    expect(mockOnSave).toHaveBeenCalledWith(undefined);
  });

  it('should trim whitespace from notes', () => {
    render(
      <AssessmentResults
        result={excellentResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    // Open notes section
    fireEvent.click(screen.getByText('Add Notes'));

    // Add notes with whitespace
    const notesInput = screen.getByPlaceholderText('Add any additional observations...');
    fireEvent.change(notesInput, { target: { value: '  Great watermelon!  ' } });

    // Save assessment
    fireEvent.click(screen.getByText('Save Assessment'));

    expect(mockOnSave).toHaveBeenCalledWith('Great watermelon!');
  });

  it('should display score breakdown section', () => {
    render(
      <AssessmentResults
        result={excellentResult}
        onSave={mockOnSave}
        onRestart={mockOnRestart}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('Score Breakdown')).toBeInTheDocument();
    expect(screen.getByText('Overall Score')).toBeInTheDocument();
    expect(screen.getByText('85/100')).toBeInTheDocument();
  });
});
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProgressStats } from '../ProgressStats';
import { AccuracyStatistics } from '../../../services/assessmentHistory';

describe('ProgressStats', () => {
  const createMockStats = (overrides: Partial<AccuracyStatistics> = {}): AccuracyStatistics => ({
    totalAssessments: 10,
    averageScore: 75,
    accuracyRate: 80,
    improvementTrend: 5,
    bestScore: 95,
    recentAssessments: 3,
    ...overrides
  });

  it('should render all statistics correctly', () => {
    const stats = createMockStats();
    render(<ProgressStats stats={stats} />);

    expect(screen.getByText('10')).toBeInTheDocument(); // Total assessments
    expect(screen.getByText('75/100')).toBeInTheDocument(); // Average score
    expect(screen.getByText('80%')).toBeInTheDocument(); // Accuracy rate
    expect(screen.getByText('Improving')).toBeInTheDocument(); // Trend
    expect(screen.getByText('3 in last 30 days')).toBeInTheDocument(); // Recent assessments
    expect(screen.getByText('Best: 95/100')).toBeInTheDocument(); // Best score
  });

  it('should show correct colors for high scores', () => {
    const stats = createMockStats({ averageScore: 85, accuracyRate: 90 });
    render(<ProgressStats stats={stats} />);

    const scoreElement = screen.getByText('85/100');
    const accuracyElement = screen.getByText('90%');

    expect(scoreElement).toHaveClass('text-green-600');
    expect(accuracyElement).toHaveClass('text-green-600');
  });

  it('should show correct colors for medium scores', () => {
    const stats = createMockStats({ averageScore: 65, accuracyRate: 70 });
    render(<ProgressStats stats={stats} />);

    const scoreElement = screen.getByText('65/100');
    const accuracyElement = screen.getByText('70%');

    expect(scoreElement).toHaveClass('text-yellow-600');
    expect(accuracyElement).toHaveClass('text-yellow-600');
  });

  it('should show correct colors for low scores', () => {
    const stats = createMockStats({ averageScore: 45, accuracyRate: 50 });
    render(<ProgressStats stats={stats} />);

    const scoreElement = screen.getByText('45/100');
    const accuracyElement = screen.getByText('50%');

    expect(scoreElement).toHaveClass('text-red-600');
    expect(accuracyElement).toHaveClass('text-red-600');
  });

  it('should show improving trend correctly', () => {
    const stats = createMockStats({ improvementTrend: 10 });
    render(<ProgressStats stats={stats} />);

    expect(screen.getByText('Improving')).toBeInTheDocument();
    expect(screen.getByText('+10 points')).toBeInTheDocument();
    
    const trendElement = screen.getByText('Improving');
    expect(trendElement).toHaveClass('text-green-600');
  });

  it('should show declining trend correctly', () => {
    const stats = createMockStats({ improvementTrend: -10 });
    render(<ProgressStats stats={stats} />);

    expect(screen.getByText('Declining')).toBeInTheDocument();
    expect(screen.getByText('-10 points')).toBeInTheDocument();
    
    const trendElement = screen.getByText('Declining');
    expect(trendElement).toHaveClass('text-red-600');
  });

  it('should show stable trend correctly', () => {
    const stats = createMockStats({ improvementTrend: 2 });
    render(<ProgressStats stats={stats} />);

    expect(screen.getByText('Stable')).toBeInTheDocument();
    expect(screen.getByText('2 points')).toBeInTheDocument();
    
    const trendElement = screen.getByText('Stable');
    expect(trendElement).toHaveClass('text-gray-600');
  });

  it('should show progress insights for high performers', () => {
    const stats = createMockStats({ averageScore: 85, accuracyRate: 85 });
    render(<ProgressStats stats={stats} />);

    expect(screen.getByText('Your Progress Insights')).toBeInTheDocument();
    expect(screen.getByText(/Excellent! You're consistently making great watermelon choices/)).toBeInTheDocument();
    expect(screen.getByText(/Your predictions are very accurate/)).toBeInTheDocument();
  });

  it('should show progress insights for medium performers', () => {
    const stats = createMockStats({ averageScore: 65, accuracyRate: 70 });
    render(<ProgressStats stats={stats} />);

    expect(screen.getByText(/Good progress! Your assessment skills are developing well/)).toBeInTheDocument();
    expect(screen.getByText(/Good accuracy! Continue providing taste feedback/)).toBeInTheDocument();
  });

  it('should show progress insights for beginners', () => {
    const stats = createMockStats({ averageScore: 45, accuracyRate: 50 });
    render(<ProgressStats stats={stats} />);

    expect(screen.getByText(/Keep practicing! Each assessment helps you learn/)).toBeInTheDocument();
    expect(screen.getByText(/Keep providing taste feedback/)).toBeInTheDocument();
  });

  it('should show insights for users without taste feedback', () => {
    const stats = createMockStats({ accuracyRate: 0 });
    render(<ProgressStats stats={stats} />);

    expect(screen.getByText(/Add taste feedback to your assessments/)).toBeInTheDocument();
  });

  it('should not show insights section when no assessments exist', () => {
    const stats = createMockStats({ totalAssessments: 0 });
    render(<ProgressStats stats={stats} />);

    expect(screen.queryByText('Your Progress Insights')).not.toBeInTheDocument();
  });

  it('should handle zero values gracefully', () => {
    const stats = createMockStats({
      totalAssessments: 0,
      averageScore: 0,
      accuracyRate: 0,
      improvementTrend: 0,
      bestScore: 0,
      recentAssessments: 0
    });
    render(<ProgressStats stats={stats} />);

    expect(screen.getByText('0')).toBeInTheDocument(); // Total assessments
    expect(screen.getByText('0/100')).toBeInTheDocument(); // Average score
    expect(screen.getByText('0%')).toBeInTheDocument(); // Accuracy rate
    expect(screen.getByText('Stable')).toBeInTheDocument(); // Trend
  });
});
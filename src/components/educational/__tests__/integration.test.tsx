import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EducationalGuide } from '../EducationalGuide';

// Mock Audio for the integration test
global.Audio = vi.fn().mockImplementation(() => ({
  play: vi.fn().mockResolvedValue(undefined),
}));

describe('Educational Content System Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should provide complete educational workflow', async () => {
    render(<EducationalGuide />);

    // Verify main guide is displayed
    expect(screen.getByText('Watermelon Selection Guide')).toBeInTheDocument();
    expect(screen.getByText('Learn how to pick the sweetest watermelons every time')).toBeInTheDocument();

    // Verify all guide sections are present
    expect(screen.getByText('Field Spot Color')).toBeInTheDocument();
    expect(screen.getByText('Stem Condition')).toBeInTheDocument();
    expect(screen.getByText('Surface Webbing')).toBeInTheDocument();
    expect(screen.getByText('Shape and Symmetry')).toBeInTheDocument();
    expect(screen.getByText('The Thump Test')).toBeInTheDocument();
    expect(screen.getByText('Weight and Density')).toBeInTheDocument();

    // Test search functionality
    const searchInput = screen.getByPlaceholderText('Search guide content...');
    fireEvent.change(searchInput, { target: { value: 'field spot' } });

    // Should show search results
    expect(screen.getByText('1 result for "field spot"')).toBeInTheDocument();
    expect(screen.getByText('Field Spot Color')).toBeInTheDocument();
    expect(screen.queryByText('Stem Condition')).not.toBeInTheDocument();

    // Clear search
    fireEvent.change(searchInput, { target: { value: '' } });
    expect(screen.getByText('Stem Condition')).toBeInTheDocument();

    // Test tips tab
    const tipsButton = screen.getByRole('button', { name: 'Pro Tips' });
    fireEvent.click(tipsButton);

    expect(screen.getByRole('heading', { name: 'Pro Tips' })).toBeInTheDocument();
    expect(screen.getByText(/Shop for watermelons in the morning/)).toBeInTheDocument();
    expect(screen.getByText(/Don't be afraid to pick up and examine multiple watermelons/)).toBeInTheDocument();

    // Test mistakes tab
    const mistakesButton = screen.getByRole('button', { name: 'Common Mistakes' });
    fireEvent.click(mistakesButton);

    expect(screen.getByText('Common Mistakes to Avoid')).toBeInTheDocument();
    expect(screen.getByText(/Choosing based on size alone/)).toBeInTheDocument();
    expect(screen.getByText(/Ignoring the field spot color/)).toBeInTheDocument();

    // Return to guide tab
    const guideButton = screen.getByRole('button', { name: 'Visual Guide' });
    fireEvent.click(guideButton);

    expect(screen.getByText('Field Spot Color')).toBeInTheDocument();
  });

  it('should handle audio playback for educational content', async () => {
    render(<EducationalGuide />);

    // Find and click an audio button
    const audioButtons = screen.getAllByLabelText(/Play pronunciation/);
    expect(audioButtons.length).toBeGreaterThan(0);

    fireEvent.click(audioButtons[0]);

    // Verify Audio constructor was called
    expect(global.Audio).toHaveBeenCalled();
  });

  it('should provide responsive navigation between content types', () => {
    render(<EducationalGuide />);

    // Start with guide content
    expect(screen.getByText('Field Spot Color')).toBeInTheDocument();

    // Switch to tips
    fireEvent.click(screen.getByRole('button', { name: 'Pro Tips' }));
    expect(screen.queryByText('Field Spot Color')).not.toBeInTheDocument();
    expect(screen.getByText(/Shop for watermelons in the morning/)).toBeInTheDocument();

    // Switch to mistakes
    fireEvent.click(screen.getByRole('button', { name: 'Common Mistakes' }));
    expect(screen.queryByText(/Shop for watermelons in the morning/)).not.toBeInTheDocument();
    expect(screen.getByText(/Choosing based on size alone/)).toBeInTheDocument();

    // Back to guide
    fireEvent.click(screen.getByRole('button', { name: 'Visual Guide' }));
    expect(screen.queryByText(/Choosing based on size alone/)).not.toBeInTheDocument();
    expect(screen.getByText('Field Spot Color')).toBeInTheDocument();
  });

  it('should maintain search functionality across tab switches', () => {
    render(<EducationalGuide />);

    // Perform a search
    const searchInput = screen.getByPlaceholderText('Search guide content...');
    fireEvent.change(searchInput, { target: { value: 'sound' } });

    expect(screen.getByText(/result.*for "sound"/)).toBeInTheDocument();

    // Switch to tips tab
    fireEvent.click(screen.getByRole('button', { name: 'Pro Tips' }));
    
    // Search should still be active in input
    expect(searchInput).toHaveValue('sound');

    // Switch back to guide - should auto-switch due to active search
    fireEvent.change(searchInput, { target: { value: 'thump' } });
    
    // Should be back on guide tab with search results
    expect(screen.getByText('The Thump Test')).toBeInTheDocument();
  });
});
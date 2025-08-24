import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GuideSection } from '../GuideSection';
import { GuideSection as GuideSectionType } from '../../../types';
import { EducationalContentService } from '../../../services/educationalContent';

// Mock the EducationalContentService
vi.mock('../../../services/educationalContent');

const mockSection: GuideSectionType = {
  id: 'test-section',
  title: 'Test Section',
  description: 'This is a test section description with detailed information.',
  imageUrl: '/images/test-image.jpg',
  audioUrl: '/audio/test-audio.mp3'
};

const mockSectionWithoutMedia: GuideSectionType = {
  id: 'test-section-no-media',
  title: 'Test Section No Media',
  description: 'This section has no image or audio.'
};

describe('GuideSection', () => {
  let mockEducationalService: any;

  beforeEach(() => {
    mockEducationalService = {
      playAudioPronunciation: vi.fn().mockResolvedValue(undefined)
    };
    (EducationalContentService.getInstance as any).mockReturnValue(mockEducationalService);
  });

  it('should render section title and description', () => {
    render(<GuideSection section={mockSection} />);
    
    expect(screen.getByText('Test Section')).toBeInTheDocument();
    expect(screen.getByText(/This is a test section description/)).toBeInTheDocument();
  });

  it('should render image when imageUrl is provided', () => {
    render(<GuideSection section={mockSection} />);
    
    const image = screen.getByAltText('Test Section');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', '/images/test-image.jpg');
  });

  it('should not render image when imageUrl is not provided', () => {
    render(<GuideSection section={mockSectionWithoutMedia} />);
    
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('should show fallback when image fails to load', () => {
    render(<GuideSection section={mockSection} />);
    
    const image = screen.getByAltText('Test Section');
    fireEvent.error(image);
    
    expect(screen.getByText('Image not available')).toBeInTheDocument();
  });

  it('should render audio button when audioUrl is provided', () => {
    render(<GuideSection section={mockSection} />);
    
    const audioButton = screen.getByLabelText('Play pronunciation for Test Section');
    expect(audioButton).toBeInTheDocument();
  });

  it('should not render audio button when audioUrl is not provided', () => {
    render(<GuideSection section={mockSectionWithoutMedia} />);
    
    expect(screen.queryByLabelText(/Play pronunciation/)).not.toBeInTheDocument();
  });

  it('should call playAudioPronunciation when audio button is clicked', async () => {
    render(<GuideSection section={mockSection} />);
    
    const audioButton = screen.getByLabelText('Play pronunciation for Test Section');
    fireEvent.click(audioButton);
    
    expect(mockEducationalService.playAudioPronunciation).toHaveBeenCalledWith('/audio/test-audio.mp3');
  });

  it('should disable audio button while playing', async () => {
    // Make the audio play take some time
    mockEducationalService.playAudioPronunciation.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<GuideSection section={mockSection} />);
    
    const audioButton = screen.getByLabelText('Play pronunciation for Test Section');
    fireEvent.click(audioButton);
    
    expect(audioButton).toBeDisabled();
    
    await waitFor(() => {
      expect(audioButton).not.toBeDisabled();
    });
  });

  it('should handle audio playback errors gracefully', async () => {
    mockEducationalService.playAudioPronunciation.mockRejectedValue(new Error('Audio failed'));
    const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(<GuideSection section={mockSection} />);
    
    const audioButton = screen.getByLabelText('Play pronunciation for Test Section');
    fireEvent.click(audioButton);
    
    await waitFor(() => {
      expect(audioButton).not.toBeDisabled();
    });

    expect(consoleSpy).toHaveBeenCalledWith('Failed to play audio:', expect.any(Error));
    consoleSpy.mockRestore();
  });

  it('should apply custom className', () => {
    const { container } = render(<GuideSection section={mockSection} className="custom-class" />);
    
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('should have proper accessibility attributes', () => {
    render(<GuideSection section={mockSection} />);
    
    const audioButton = screen.getByLabelText('Play pronunciation for Test Section');
    expect(audioButton).toHaveAttribute('aria-label', 'Play pronunciation for Test Section');
    
    const image = screen.getByAltText('Test Section');
    expect(image).toHaveAttribute('alt', 'Test Section');
  });

  it('should use lazy loading for images', () => {
    render(<GuideSection section={mockSection} />);
    
    const image = screen.getByAltText('Test Section');
    expect(image).toHaveAttribute('loading', 'lazy');
  });
});
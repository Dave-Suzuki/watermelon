import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SoundWorkflow } from '../SoundWorkflow';
import { soundService } from '../../../services/soundService';

// Mock the sound service
vi.mock('../../../services/soundService', () => ({
  soundService: {
    requestMicrophonePermission: vi.fn(),
    startRecording: vi.fn(),
    stopRecording: vi.fn(),
    analyzeSound: vi.fn(),
    getAudioLevel: vi.fn()
  }
}));

const mockSoundService = soundService as any;

describe('SoundWorkflow', () => {
  const mockOnComplete = vi.fn();
  const mockOnError = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockSoundService.requestMicrophonePermission.mockResolvedValue(true);
    mockSoundService.getAudioLevel.mockReturnValue(0.5);
  });

  it('should render instructions initially when permission is granted', async () => {
    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Sound Test Instructions')).toBeInTheDocument();
      expect(screen.getByText('Start Sound Test')).toBeInTheDocument();
    });
  });

  it('should show permission request when microphone access is denied', async () => {
    mockSoundService.requestMicrophonePermission.mockResolvedValue(false);

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Microphone Access Required')).toBeInTheDocument();
      expect(screen.getByText('Grant Permission')).toBeInTheDocument();
    });
  });

  it('should start recording when start button is clicked', async () => {
    mockSoundService.startRecording.mockResolvedValue(undefined);

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Start Sound Test')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Start Sound Test'));

    await waitFor(() => {
      expect(mockSoundService.startRecording).toHaveBeenCalled();
      expect(screen.getByText('Recording in Progress')).toBeInTheDocument();
    });
  });

  it('should handle recording errors gracefully', async () => {
    mockSoundService.startRecording.mockRejectedValue(new Error('Recording failed'));

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Start Sound Test')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Start Sound Test'));

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('Failed to start recording: Error: Recording failed');
    });
  });

  it('should complete analysis and show results', async () => {
    const mockAudioBlob = new Blob(['audio'], { type: 'audio/wav' });
    const mockAnalysisResult = {
      tapSoundType: 'hollow' as const,
      resonanceQuality: 7.5,
      frequencyPattern: [0.1, 0.2, 0.3],
      dominantFrequency: 150,
      score: 85,
      confidence: 0.9,
      recommendation: 'Great sound! This watermelon appears to be ripe.'
    };

    mockSoundService.startRecording.mockResolvedValue(undefined);
    mockSoundService.stopRecording.mockResolvedValue(mockAudioBlob);
    mockSoundService.analyzeSound.mockResolvedValue(mockAnalysisResult);

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    // Start recording
    await waitFor(() => {
      expect(screen.getByText('Start Sound Test')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Start Sound Test'));

    // Stop recording
    await waitFor(() => {
      expect(screen.getByText('Stop Recording Early')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Stop Recording Early'));

    // Check results
    await waitFor(() => {
      expect(screen.getByText('Sound Analysis Complete')).toBeInTheDocument();
      expect(screen.getByText('85/100')).toBeInTheDocument();
      expect(mockOnComplete).toHaveBeenCalledWith(mockAnalysisResult);
    });
  });

  it('should allow retrying the analysis', async () => {
    const mockAudioBlob = new Blob(['audio'], { type: 'audio/wav' });
    const mockAnalysisResult = {
      tapSoundType: 'flat' as const,
      resonanceQuality: 3.0,
      frequencyPattern: [0.1, 0.2, 0.3],
      dominantFrequency: 400,
      score: 30,
      confidence: 0.6,
      recommendation: 'The flat sound suggests this watermelon may not be fully ripe.'
    };

    mockSoundService.requestMicrophonePermission.mockResolvedValue(true);
    mockSoundService.startRecording.mockResolvedValue(undefined);
    mockSoundService.stopRecording.mockResolvedValue(mockAudioBlob);
    mockSoundService.analyzeSound.mockResolvedValue(mockAnalysisResult);

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    // Wait for permission check and instructions
    await waitFor(() => {
      expect(screen.getByText('Start Sound Test')).toBeInTheDocument();
    });

    // Complete one analysis
    fireEvent.click(screen.getByText('Start Sound Test'));
    await waitFor(() => screen.getByText('Stop Recording Early'));
    fireEvent.click(screen.getByText('Stop Recording Early'));

    await waitFor(() => {
      expect(screen.getByText('Test Another Spot')).toBeInTheDocument();
    });

    // Retry
    fireEvent.click(screen.getByText('Test Another Spot'));

    await waitFor(() => {
      expect(screen.getByText('Sound Test Instructions')).toBeInTheDocument();
    });
  });

  it('should handle analysis errors', async () => {
    const mockAudioBlob = new Blob(['audio'], { type: 'audio/wav' });

    mockSoundService.requestMicrophonePermission.mockResolvedValue(true);
    mockSoundService.startRecording.mockResolvedValue(undefined);
    mockSoundService.stopRecording.mockResolvedValue(mockAudioBlob);
    mockSoundService.analyzeSound.mockRejectedValue(new Error('Analysis failed'));

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    // Wait for permission check and instructions
    await waitFor(() => {
      expect(screen.getByText('Start Sound Test')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Start Sound Test'));
    await waitFor(() => screen.getByText('Stop Recording Early'));
    fireEvent.click(screen.getByText('Stop Recording Early'));

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('Analysis failed: Error: Analysis failed');
    });
  });

  it('should retry permission request when grant permission is clicked', async () => {
    mockSoundService.requestMicrophonePermission
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Grant Permission')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Grant Permission'));

    await waitFor(() => {
      expect(screen.getByText('Sound Test Instructions')).toBeInTheDocument();
    });
  });
});
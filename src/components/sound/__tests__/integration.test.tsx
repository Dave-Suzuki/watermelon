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

describe('Sound Analysis Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSoundService.getAudioLevel.mockReturnValue(0.5);
  });

  it('should complete full sound analysis workflow', async () => {
    const mockOnComplete = vi.fn();
    const mockOnError = vi.fn();

    // Mock successful permission
    mockSoundService.requestMicrophonePermission.mockResolvedValue(true);

    // Mock successful recording
    mockSoundService.startRecording.mockResolvedValue(undefined);
    
    // Mock successful analysis
    const mockAudioBlob = new Blob(['audio data'], { type: 'audio/wav' });
    const mockAnalysisResult = {
      tapSoundType: 'hollow' as const,
      resonanceQuality: 7.5,
      frequencyPattern: [0.1, 0.2, 0.3, 0.4, 0.5],
      dominantFrequency: 150,
      score: 85,
      confidence: 0.9,
      recommendation: 'Great! The hollow sound suggests this watermelon is ripe.'
    };

    mockSoundService.stopRecording.mockResolvedValue(mockAudioBlob);
    mockSoundService.analyzeSound.mockResolvedValue(mockAnalysisResult);

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    // 1. Should start with instructions
    await waitFor(() => {
      expect(screen.getByText('Sound Test Instructions')).toBeInTheDocument();
    });

    // 2. Start recording
    fireEvent.click(screen.getByText('Start Sound Test'));

    await waitFor(() => {
      expect(screen.getByText('Recording in Progress')).toBeInTheDocument();
      expect(screen.getByText('Tap the watermelon now!')).toBeInTheDocument();
    });

    // 3. Stop recording (simulate automatic stop after timer)
    fireEvent.click(screen.getByText('Stop Recording Early'));

    // 4. Should show analyzing state
    await waitFor(() => {
      expect(screen.getByText('Analyzing Sound...')).toBeInTheDocument();
    });

    // 5. Should show results
    await waitFor(() => {
      expect(screen.getByText('Sound Analysis Complete')).toBeInTheDocument();
      expect(screen.getByText('85/100')).toBeInTheDocument();
      expect(screen.getByText('hollow')).toBeInTheDocument();
      expect(screen.getByText('7.5/10')).toBeInTheDocument();
      expect(screen.getByText('150 Hz')).toBeInTheDocument();
    });

    // 6. Verify callbacks
    expect(mockOnComplete).toHaveBeenCalledWith(mockAnalysisResult);
    expect(mockOnError).not.toHaveBeenCalled();

    // 7. Test retry functionality
    fireEvent.click(screen.getByText('Test Another Spot'));

    await waitFor(() => {
      expect(screen.getByText('Sound Test Instructions')).toBeInTheDocument();
    });
  });

  it('should handle permission denial gracefully', async () => {
    const mockOnComplete = vi.fn();
    const mockOnError = vi.fn();

    // Mock permission denial
    mockSoundService.requestMicrophonePermission.mockResolvedValue(false);

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Microphone Access Required')).toBeInTheDocument();
      expect(screen.getByText('Alternative: Manual Assessment')).toBeInTheDocument();
    });

    // Test permission retry
    mockSoundService.requestMicrophonePermission.mockResolvedValue(true);
    fireEvent.click(screen.getByText('Grant Permission'));

    await waitFor(() => {
      expect(screen.getByText('Sound Test Instructions')).toBeInTheDocument();
    });
  });

  it('should handle recording errors and allow retry', async () => {
    const mockOnComplete = vi.fn();
    const mockOnError = vi.fn();

    mockSoundService.requestMicrophonePermission.mockResolvedValue(true);
    mockSoundService.startRecording.mockRejectedValue(new Error('Microphone busy'));

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => {
      expect(screen.getByText('Start Sound Test')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Start Sound Test'));

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('Failed to start recording: Error: Microphone busy');
    });

    // Should show error and retry option
    await waitFor(() => {
      expect(screen.getByText('Try Again')).toBeInTheDocument();
    });
  });

  it('should handle analysis errors and show appropriate feedback', async () => {
    const mockOnComplete = vi.fn();
    const mockOnError = vi.fn();

    mockSoundService.requestMicrophonePermission.mockResolvedValue(true);
    mockSoundService.startRecording.mockResolvedValue(undefined);
    
    const mockAudioBlob = new Blob(['audio data'], { type: 'audio/wav' });
    mockSoundService.stopRecording.mockResolvedValue(mockAudioBlob);
    mockSoundService.analyzeSound.mockRejectedValue(new Error('Invalid audio format'));

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    // Complete recording flow
    await waitFor(() => screen.getByText('Start Sound Test'));
    fireEvent.click(screen.getByText('Start Sound Test'));
    
    await waitFor(() => screen.getByText('Stop Recording Early'));
    fireEvent.click(screen.getByText('Stop Recording Early'));

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('Analysis failed: Error: Invalid audio format');
    });
  });

  it('should show real-time audio level feedback during recording', async () => {
    const mockOnComplete = vi.fn();
    const mockOnError = vi.fn();

    mockSoundService.requestMicrophonePermission.mockResolvedValue(true);
    mockSoundService.startRecording.mockResolvedValue(undefined);
    
    // Mock varying audio levels
    let audioLevel = 0;
    mockSoundService.getAudioLevel.mockImplementation(() => {
      audioLevel = (audioLevel + 0.1) % 1; // Cycle from 0 to 1
      return audioLevel;
    });

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    await waitFor(() => screen.getByText('Start Sound Test'));
    fireEvent.click(screen.getByText('Start Sound Test'));

    await waitFor(() => {
      expect(screen.getByText('Audio Level')).toBeInTheDocument();
      expect(screen.getByText('Recording Active')).toBeInTheDocument();
    });

    // Audio level visualization should be present
    const audioLevelContainer = screen.getByText('Audio Level').parentElement;
    expect(audioLevelContainer).toBeInTheDocument();
  });

  it('should display high score results correctly', async () => {
    const mockOnComplete = vi.fn();
    const mockOnError = vi.fn();

    mockSoundService.requestMicrophonePermission.mockResolvedValue(true);
    mockSoundService.startRecording.mockResolvedValue(undefined);
    
    const mockAudioBlob = new Blob(['audio data'], { type: 'audio/wav' });
    mockSoundService.stopRecording.mockResolvedValue(mockAudioBlob);

    const highScoreResult = {
      tapSoundType: 'deep' as const,
      resonanceQuality: 9.0,
      frequencyPattern: [0.8, 0.6, 0.4, 0.2, 0.1],
      dominantFrequency: 100,
      score: 95,
      confidence: 0.95,
      recommendation: 'Excellent deep sound! This watermelon is perfectly ripe.'
    };

    mockSoundService.analyzeSound.mockResolvedValue(highScoreResult);

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    // Complete workflow
    await waitFor(() => screen.getByText('Start Sound Test'));
    fireEvent.click(screen.getByText('Start Sound Test'));
    
    await waitFor(() => screen.getByText('Stop Recording Early'));
    fireEvent.click(screen.getByText('Stop Recording Early'));

    await waitFor(() => {
      expect(screen.getByText('95/100')).toBeInTheDocument();
      expect(screen.getByText('Excellent deep sound! This watermelon is perfectly ripe.')).toBeInTheDocument();
    });
  });

  it('should display low score results correctly', async () => {
    const mockOnComplete = vi.fn();
    const mockOnError = vi.fn();

    mockSoundService.requestMicrophonePermission.mockResolvedValue(true);
    mockSoundService.startRecording.mockResolvedValue(undefined);
    
    const mockAudioBlob = new Blob(['audio data'], { type: 'audio/wav' });
    mockSoundService.stopRecording.mockResolvedValue(mockAudioBlob);

    const lowScoreResult = {
      tapSoundType: 'flat' as const,
      resonanceQuality: 2.5,
      frequencyPattern: [0.1, 0.2, 0.6, 0.4, 0.3],
      dominantFrequency: 350,
      score: 25,
      confidence: 0.7,
      recommendation: 'The flat sound suggests this watermelon is not ripe.'
    };

    mockSoundService.analyzeSound.mockResolvedValue(lowScoreResult);

    render(<SoundWorkflow onComplete={mockOnComplete} onError={mockOnError} />);

    // Complete workflow
    await waitFor(() => screen.getByText('Start Sound Test'));
    fireEvent.click(screen.getByText('Start Sound Test'));
    
    await waitFor(() => screen.getByText('Stop Recording Early'));
    fireEvent.click(screen.getByText('Stop Recording Early'));

    await waitFor(() => {
      expect(screen.getByText('25/100')).toBeInTheDocument();
      expect(screen.getByText('The flat sound suggests this watermelon is not ripe.')).toBeInTheDocument();
    });
  });
});
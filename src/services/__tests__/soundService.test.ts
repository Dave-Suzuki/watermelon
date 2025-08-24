import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SoundService } from '../soundService';

// Mock Web APIs
const mockGetUserMedia = vi.fn();
const mockMediaRecorder = vi.fn();
const mockAudioContext = vi.fn();

// Setup global mocks
Object.defineProperty(global, 'navigator', {
  value: {
    mediaDevices: {
      getUserMedia: mockGetUserMedia
    }
  },
  writable: true
});

Object.defineProperty(global, 'MediaRecorder', {
  value: mockMediaRecorder,
  writable: true
});

Object.defineProperty(global, 'AudioContext', {
  value: mockAudioContext,
  writable: true
});

// Mock Blob.arrayBuffer method
const originalBlob = global.Blob;
global.Blob = class extends originalBlob {
  arrayBuffer() {
    return Promise.resolve(new ArrayBuffer(8));
  }
} as any;

describe('SoundService', () => {
  let soundService: SoundService;

  beforeEach(() => {
    soundService = new SoundService();
    vi.clearAllMocks();
  });

  describe('requestMicrophonePermission', () => {
    it('should return true when microphone permission is granted', async () => {
      const mockStream = {
        getTracks: vi.fn().mockReturnValue([{ stop: vi.fn() }])
      };
      mockGetUserMedia.mockResolvedValue(mockStream);

      const result = await soundService.requestMicrophonePermission();

      expect(result).toBe(true);
      expect(mockGetUserMedia).toHaveBeenCalledWith({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          sampleRate: 44100
        }
      });
    });

    it('should return false when microphone permission is denied', async () => {
      mockGetUserMedia.mockRejectedValue(new Error('Permission denied'));

      const result = await soundService.requestMicrophonePermission();

      expect(result).toBe(false);
    });
  });

  describe('analyzeSound', () => {
    it('should analyze audio blob and return sound analysis result', async () => {
      const mockAudioBlob = new Blob(['audio data'], { type: 'audio/wav' });
      
      // Mock audio buffer
      const mockAudioBuffer = {
        getChannelData: vi.fn().mockReturnValue(new Float32Array([0.1, 0.2, 0.3, 0.4, 0.5]))
      };

      // Mock AudioContext for analysis
      mockAudioContext.mockImplementation(() => ({
        decodeAudioData: vi.fn().mockResolvedValue(mockAudioBuffer)
      }));

      const result = await soundService.analyzeSound(mockAudioBlob);

      expect(result).toHaveProperty('tapSoundType');
      expect(result).toHaveProperty('resonanceQuality');
      expect(result).toHaveProperty('frequencyPattern');
      expect(result).toHaveProperty('dominantFrequency');
      expect(result).toHaveProperty('score');
      expect(result).toHaveProperty('confidence');
      expect(result).toHaveProperty('recommendation');
      
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });

    it('should throw error when audio analysis fails', async () => {
      const mockAudioBlob = new Blob(['invalid audio'], { type: 'audio/wav' });
      
      mockAudioContext.mockImplementation(() => ({
        decodeAudioData: vi.fn().mockRejectedValue(new Error('Invalid audio format'))
      }));

      await expect(soundService.analyzeSound(mockAudioBlob)).rejects.toThrow('Sound analysis failed');
    });
  });

  describe('sound pattern classification', () => {
    it('should classify sounds based on frequency patterns', async () => {
      const mockAudioBlob = new Blob(['audio data'], { type: 'audio/wav' });
      
      // Mock audio buffer with specific frequency pattern
      const mockAudioBuffer = {
        getChannelData: vi.fn().mockReturnValue(
          new Float32Array(Array(1024).fill(0).map((_, i) => 
            i < 50 ? 0.8 : 0.1 // Strong low frequency component
          ))
        )
      };

      mockAudioContext.mockImplementation(() => ({
        decodeAudioData: vi.fn().mockResolvedValue(mockAudioBuffer)
      }));

      const result = await soundService.analyzeSound(mockAudioBlob);

      expect(['deep', 'hollow', 'flat']).toContain(result.tapSoundType);
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
    });
  });

  describe('getAudioLevel', () => {
    it('should return 0 when no analyser is available', () => {
      const level = soundService.getAudioLevel();
      expect(level).toBe(0);
    });
  });

  describe('error handling', () => {
    it('should handle microphone access errors gracefully', async () => {
      mockGetUserMedia.mockRejectedValue(new Error('NotAllowedError'));

      const hasPermission = await soundService.requestMicrophonePermission();
      expect(hasPermission).toBe(false);
    });

    it('should reject stopRecording when no active recording', async () => {
      await expect(soundService.stopRecording()).rejects.toThrow('No active recording');
    });
  });

  describe('frequency analysis', () => {
    it('should extract frequency data from audio buffer', async () => {
      const mockAudioBlob = new Blob(['audio data'], { type: 'audio/wav' });
      
      const mockAudioBuffer = {
        getChannelData: vi.fn().mockReturnValue(new Float32Array([0.5, 0.3, 0.8, 0.2, 0.6]))
      };

      mockAudioContext.mockImplementation(() => ({
        decodeAudioData: vi.fn().mockResolvedValue(mockAudioBuffer)
      }));

      const result = await soundService.analyzeSound(mockAudioBlob);

      expect(result.frequencyPattern).toBeInstanceOf(Array);
      expect(result.frequencyPattern.length).toBeGreaterThan(0);
      expect(result.dominantFrequency).toBeGreaterThanOrEqual(0);
    });

    it('should calculate resonance quality', async () => {
      const mockAudioBlob = new Blob(['audio data'], { type: 'audio/wav' });
      
      const mockAudioBuffer = {
        getChannelData: vi.fn().mockReturnValue(new Float32Array([0.9, 0.1, 0.1, 0.1, 0.1]))
      };

      mockAudioContext.mockImplementation(() => ({
        decodeAudioData: vi.fn().mockResolvedValue(mockAudioBuffer)
      }));

      const result = await soundService.analyzeSound(mockAudioBlob);

      expect(result.resonanceQuality).toBeGreaterThanOrEqual(0);
      expect(result.resonanceQuality).toBeLessThanOrEqual(10);
    });
  });

  describe('sound recommendations', () => {
    it('should provide appropriate recommendations based on score', async () => {
      const mockAudioBlob = new Blob(['audio data'], { type: 'audio/wav' });
      
      const mockAudioBuffer = {
        getChannelData: vi.fn().mockReturnValue(new Float32Array([0.5, 0.3, 0.2, 0.1, 0.1]))
      };

      mockAudioContext.mockImplementation(() => ({
        decodeAudioData: vi.fn().mockResolvedValue(mockAudioBuffer)
      }));

      const result = await soundService.analyzeSound(mockAudioBlob);

      expect(result.recommendation).toBeTruthy();
      expect(typeof result.recommendation).toBe('string');
      expect(result.recommendation.length).toBeGreaterThan(0);
    });
  });
});
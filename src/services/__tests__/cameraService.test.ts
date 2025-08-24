// Unit tests for camera service functionality

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CameraService } from '../cameraService';

// Mock canvas and context
const mockContext = {
  drawImage: vi.fn(),
  getImageData: vi.fn(),
};

const mockCanvas = {
  getContext: vi.fn().mockReturnValue(mockContext),
  toDataURL: vi.fn().mockReturnValue('data:image/jpeg;base64,mock'),
  width: 0,
  height: 0
};

// Mock HTMLCanvasElement constructor
global.HTMLCanvasElement = vi.fn().mockImplementation(() => mockCanvas);

// Mock document.createElement
const originalCreateElement = document.createElement;
document.createElement = vi.fn().mockImplementation((tagName) => {
  if (tagName === 'canvas') {
    return mockCanvas;
  }
  return originalCreateElement.call(document, tagName);
});

// Mock getUserMedia
const mockGetUserMedia = vi.fn();
Object.defineProperty(navigator, 'mediaDevices', {
  writable: true,
  value: {
    getUserMedia: mockGetUserMedia,
    enumerateDevices: vi.fn()
  }
});

// Mock permissions API
Object.defineProperty(navigator, 'permissions', {
  writable: true,
  value: {
    query: vi.fn()
  }
});

describe('CameraService', () => {
  let cameraService: CameraService;

  beforeEach(() => {
    vi.clearAllMocks();
    cameraService = new CameraService();
  });

  afterEach(() => {
    cameraService.dispose();
  });

  describe('checkPermissions', () => {
    it('returns granted permission state', async () => {
      vi.mocked(navigator.permissions.query).mockResolvedValue({
        state: 'granted'
      } as PermissionStatus);

      const result = await cameraService.checkPermissions();

      expect(result).toEqual({
        granted: true,
        denied: false,
        prompt: false
      });
    });

    it('returns denied permission state', async () => {
      vi.mocked(navigator.permissions.query).mockResolvedValue({
        state: 'denied'
      } as PermissionStatus);

      const result = await cameraService.checkPermissions();

      expect(result).toEqual({
        granted: false,
        denied: true,
        prompt: false
      });
    });

    it('returns prompt permission state', async () => {
      vi.mocked(navigator.permissions.query).mockResolvedValue({
        state: 'prompt'
      } as PermissionStatus);

      const result = await cameraService.checkPermissions();

      expect(result).toEqual({
        granted: false,
        denied: false,
        prompt: true
      });
    });

    it('handles browsers without permissions API', async () => {
      vi.mocked(navigator.permissions.query).mockRejectedValue(new Error('Not supported'));

      const result = await cameraService.checkPermissions();

      expect(result).toEqual({
        granted: false,
        denied: false,
        prompt: true
      });
    });
  });

  describe('checkCapabilities', () => {
    it('returns capabilities when camera is available', async () => {
      vi.mocked(navigator.mediaDevices.enumerateDevices).mockResolvedValue([
        { kind: 'videoinput', deviceId: 'camera1' } as MediaDeviceInfo,
        { kind: 'videoinput', deviceId: 'camera2' } as MediaDeviceInfo
      ]);

      const result = await cameraService.checkCapabilities();

      expect(result).toEqual({
        hasCamera: true,
        supportsFacingMode: true,
        supportsFlash: false
      });
    });

    it('returns no camera when no video devices found', async () => {
      vi.mocked(navigator.mediaDevices.enumerateDevices).mockResolvedValue([
        { kind: 'audioinput', deviceId: 'mic1' } as MediaDeviceInfo
      ]);

      const result = await cameraService.checkCapabilities();

      expect(result).toEqual({
        hasCamera: false,
        supportsFacingMode: false,
        supportsFlash: false
      });
    });

    it('handles enumerate devices error', async () => {
      vi.mocked(navigator.mediaDevices.enumerateDevices).mockRejectedValue(new Error('Access denied'));

      const result = await cameraService.checkCapabilities();

      expect(result).toEqual({
        hasCamera: true,
        supportsFacingMode: false,
        supportsFlash: false
      });
    });

    it('returns no camera when mediaDevices not available', async () => {
      // Mock navigator without mediaDevices
      const originalMediaDevices = navigator.mediaDevices;
      Object.defineProperty(navigator, 'mediaDevices', {
        writable: true,
        value: undefined
      });

      const result = await cameraService.checkCapabilities();

      expect(result).toEqual({
        hasCamera: false,
        supportsFacingMode: false,
        supportsFlash: false
      });

      // Restore mediaDevices
      Object.defineProperty(navigator, 'mediaDevices', {
        writable: true,
        value: originalMediaDevices
      });
    });
  });

  describe('startCamera', () => {
    it('starts camera with default options', async () => {
      const mockStream = {
        getTracks: vi.fn().mockReturnValue([])
      } as unknown as MediaStream;

      mockGetUserMedia.mockResolvedValue(mockStream);

      const result = await cameraService.startCamera();

      expect(mockGetUserMedia).toHaveBeenCalledWith({
        video: {
          width: 1280,
          height: 720,
          facingMode: 'environment'
        }
      });
      expect(result).toBe(mockStream);
    });

    it('starts camera with custom options', async () => {
      const mockStream = {
        getTracks: vi.fn().mockReturnValue([])
      } as unknown as MediaStream;

      mockGetUserMedia.mockResolvedValue(mockStream);

      const options = {
        width: 640,
        height: 480,
        facingMode: 'user' as const
      };

      await cameraService.startCamera(options);

      expect(mockGetUserMedia).toHaveBeenCalledWith({
        video: {
          width: 640,
          height: 480,
          facingMode: 'user'
        }
      });
    });

    it('handles permission denied error', async () => {
      const error = new Error('Permission denied');
      error.name = 'NotAllowedError';
      mockGetUserMedia.mockRejectedValue(error);

      await expect(cameraService.startCamera()).rejects.toEqual({
        type: 'permission',
        message: 'Camera access denied. Please enable camera permissions to use visual analysis.',
        recoverable: true
      });
    });

    it('handles no camera found error', async () => {
      const error = new Error('No camera found');
      error.name = 'NotFoundError';
      mockGetUserMedia.mockRejectedValue(error);

      await expect(cameraService.startCamera()).rejects.toEqual({
        type: 'hardware',
        message: 'No camera found on this device.',
        recoverable: false
      });
    });

    it('handles camera in use error', async () => {
      const error = new Error('Camera in use');
      error.name = 'NotReadableError';
      mockGetUserMedia.mockRejectedValue(error);

      await expect(cameraService.startCamera()).rejects.toEqual({
        type: 'hardware',
        message: 'Camera is already in use by another application.',
        recoverable: true
      });
    });
  });

  describe('stopCamera', () => {
    it('stops all tracks in the stream', async () => {
      const mockTrack = { stop: vi.fn() };
      const mockStream = {
        getTracks: vi.fn().mockReturnValue([mockTrack])
      } as unknown as MediaStream;

      mockGetUserMedia.mockResolvedValue(mockStream);
      await cameraService.startCamera();

      cameraService.stopCamera();

      expect(mockTrack.stop).toHaveBeenCalled();
    });

    it('handles no active stream', () => {
      expect(() => cameraService.stopCamera()).not.toThrow();
    });
  });

  describe('captureImage', () => {
    it('captures image from video element', () => {
      const mockVideo = {
        videoWidth: 1280,
        videoHeight: 720
      } as HTMLVideoElement;

      const result = cameraService.captureImage(mockVideo);

      expect(mockCanvas.width).toBe(1280);
      expect(mockCanvas.height).toBe(720);
      expect(mockContext.drawImage).toHaveBeenCalledWith(mockVideo, 0, 0, 1280, 720);
      expect(mockCanvas.toDataURL).toHaveBeenCalledWith('image/jpeg', 0.8);
      expect(result).toBe('data:image/jpeg;base64,mock');
    });

    it('captures image with custom options', () => {
      const mockVideo = {
        videoWidth: 1280,
        videoHeight: 720
      } as HTMLVideoElement;

      const options = {
        width: 640,
        height: 480,
        quality: 0.9
      };

      cameraService.captureImage(mockVideo, options);

      expect(mockCanvas.width).toBe(640);
      expect(mockCanvas.height).toBe(480);
      expect(mockCanvas.toDataURL).toHaveBeenCalledWith('image/jpeg', 0.9);
    });

    it('throws error when canvas not initialized', () => {
      const mockVideo = {} as HTMLVideoElement;
      const serviceWithoutCanvas = new CameraService();
      // @ts-ignore - accessing private property for testing
      serviceWithoutCanvas.canvas = null;

      expect(() => serviceWithoutCanvas.captureImage(mockVideo)).toThrow('Canvas not initialized');
    });
  });

  describe('analyzeImage', () => {
    it('analyzes image and returns results', async () => {
      // Mock image data for analysis
      const mockImageData = new Uint8ClampedArray(800); // 200 pixels * 4 channels
      // Fill with yellow-ish pixels for field spot detection
      for (let i = 0; i < mockImageData.length; i += 4) {
        mockImageData[i] = 220;     // R
        mockImageData[i + 1] = 200; // G
        mockImageData[i + 2] = 100; // B
        mockImageData[i + 3] = 255; // A
      }

      mockContext.getImageData.mockReturnValue({
        data: mockImageData,
        width: 20,
        height: 10
      });

      // Mock Image constructor and onload
      const mockImage = {
        onload: null as any,
        src: '',
        width: 20,
        height: 10
      };

      global.Image = vi.fn().mockImplementation(() => mockImage);

      const analysisPromise = cameraService.analyzeImage('data:image/jpeg;base64,mock');
      
      // Simulate image load
      setTimeout(() => {
        if (mockImage.onload) {
          mockImage.onload();
        }
      }, 0);

      const result = await analysisPromise;

      expect(result).toHaveProperty('fieldSpotDetected');
      expect(result).toHaveProperty('fieldSpotColor');
      expect(result).toHaveProperty('fieldSpotConfidence');
      expect(result).toHaveProperty('stemAreaDetected');
      expect(result).toHaveProperty('stemCondition');
      expect(result).toHaveProperty('surfaceQuality');
      expect(result).toHaveProperty('analysisConfidence');
      expect(result).toHaveProperty('recommendations');
      expect(Array.isArray(result.recommendations)).toBe(true);
    }, 10000);

    it('handles analysis with no clear features', async () => {
      // Mock image data with unclear features
      const mockImageData = new Uint8ClampedArray(800); // 200 pixels * 4 channels
      // Fill with gray pixels
      for (let i = 0; i < mockImageData.length; i += 4) {
        mockImageData[i] = 128;     // R
        mockImageData[i + 1] = 128; // G
        mockImageData[i + 2] = 128; // B
        mockImageData[i + 3] = 255; // A
      }

      mockContext.getImageData.mockReturnValue({
        data: mockImageData,
        width: 20,
        height: 10
      });

      // Mock Image constructor and onload
      const mockImage = {
        onload: null as any,
        src: '',
        width: 20,
        height: 10
      };

      global.Image = vi.fn().mockImplementation(() => mockImage);

      const analysisPromise = cameraService.analyzeImage('data:image/jpeg;base64,mock');
      
      // Simulate image load
      setTimeout(() => {
        if (mockImage.onload) {
          mockImage.onload();
        }
      }, 0);

      const result = await analysisPromise;

      expect(result.fieldSpotColor).toBe('unknown');
      expect(['unknown', 'missing']).toContain(result.stemCondition);
      expect(result.analysisConfidence).toBeLessThan(0.5);
    }, 10000);
  });

  describe('dispose', () => {
    it('cleans up resources', () => {
      const mockTrack = { stop: vi.fn() };
      const mockStream = {
        getTracks: vi.fn().mockReturnValue([mockTrack])
      } as unknown as MediaStream;

      // @ts-ignore - accessing private property for testing
      cameraService.stream = mockStream;

      cameraService.dispose();

      expect(mockTrack.stop).toHaveBeenCalled();
      // @ts-ignore - accessing private property for testing
      expect(cameraService.canvas).toBeNull();
      // @ts-ignore - accessing private property for testing
      expect(cameraService.context).toBeNull();
    });
  });
});
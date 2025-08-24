// Integration tests for camera workflow functionality

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CameraWorkflow } from '../CameraWorkflow';
import { cameraService } from '../../../services/cameraService';

// Mock the camera service
vi.mock('../../../services/cameraService', () => ({
  cameraService: {
    checkPermissions: vi.fn(),
    checkCapabilities: vi.fn(),
    startCamera: vi.fn(),
    stopCamera: vi.fn(),
    captureImage: vi.fn(),
    analyzeImage: vi.fn(),
    dispose: vi.fn()
  }
}));

// Mock getUserMedia
const mockGetUserMedia = vi.fn();
Object.defineProperty(navigator, 'mediaDevices', {
  writable: true,
  value: {
    getUserMedia: mockGetUserMedia,
    enumerateDevices: vi.fn().mockResolvedValue([
      { kind: 'videoinput', deviceId: 'camera1' }
    ])
  }
});

// Mock permissions API
Object.defineProperty(navigator, 'permissions', {
  writable: true,
  value: {
    query: vi.fn().mockResolvedValue({ state: 'granted' })
  }
});

describe('CameraWorkflow', () => {
  const mockOnAnalysisComplete = vi.fn();
  const mockOnFallbackMode = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Default mock implementations
    vi.mocked(cameraService.checkPermissions).mockResolvedValue({
      granted: true,
      denied: false,
      prompt: false
    });
    
    vi.mocked(cameraService.checkCapabilities).mockResolvedValue({
      hasCamera: true,
      supportsFacingMode: true,
      supportsFlash: false
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders camera access screen initially', async () => {
    render(
      <CameraWorkflow
        onAnalysisComplete={mockOnAnalysisComplete}
        onFallbackMode={mockOnFallbackMode}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Camera Ready')).toBeInTheDocument();
    });
  });

  it('handles camera permission denied', async () => {
    vi.mocked(cameraService.checkPermissions).mockResolvedValue({
      granted: false,
      denied: true,
      prompt: false
    });

    render(
      <CameraWorkflow
        onAnalysisComplete={mockOnAnalysisComplete}
        onFallbackMode={mockOnFallbackMode}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Camera Access Denied')).toBeInTheDocument();
    });

    const fallbackButton = screen.getByText('Use Manual Assessment');
    fireEvent.click(fallbackButton);

    expect(mockOnFallbackMode).toHaveBeenCalled();
  });

  it('handles no camera available', async () => {
    vi.mocked(cameraService.checkCapabilities).mockResolvedValue({
      hasCamera: false,
      supportsFacingMode: false,
      supportsFlash: false
    });

    render(
      <CameraWorkflow
        onAnalysisComplete={mockOnAnalysisComplete}
        onFallbackMode={mockOnFallbackMode}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('No Camera Available')).toBeInTheDocument();
    });
  });

  it('progresses to capture screen when camera starts successfully', async () => {
    const mockStream = {
      getTracks: vi.fn().mockReturnValue([
        { stop: vi.fn() }
      ])
    } as unknown as MediaStream;

    vi.mocked(cameraService.startCamera).mockResolvedValue(mockStream);

    render(
      <CameraWorkflow
        onAnalysisComplete={mockOnAnalysisComplete}
        onFallbackMode={mockOnFallbackMode}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Start Camera')).toBeInTheDocument();
    });

    const startButton = screen.getByText('Start Camera');
    fireEvent.click(startButton);

    await waitFor(() => {
      expect(screen.getByText('Positioning Guide')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('handles camera start error', async () => {
    const cameraError = {
      type: 'permission' as const,
      message: 'Camera access denied',
      recoverable: true
    };

    vi.mocked(cameraService.startCamera).mockRejectedValue(cameraError);

    render(
      <CameraWorkflow
        onAnalysisComplete={mockOnAnalysisComplete}
        onFallbackMode={mockOnFallbackMode}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Start Camera')).toBeInTheDocument();
    });

    const startButton = screen.getByText('Start Camera');
    fireEvent.click(startButton);

    await waitFor(() => {
      expect(screen.getByText('Camera Error')).toBeInTheDocument();
    });
  });

  it('shows fallback mode when camera is not recoverable', async () => {
    vi.mocked(cameraService.checkCapabilities).mockResolvedValue({
      hasCamera: false,
      supportsFacingMode: false,
      supportsFlash: false
    });

    render(
      <CameraWorkflow
        onAnalysisComplete={mockOnAnalysisComplete}
        onFallbackMode={mockOnFallbackMode}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('No Camera Available')).toBeInTheDocument();
    });

    const fallbackButton = screen.getByText('Use Manual Assessment');
    fireEvent.click(fallbackButton);

    expect(mockOnFallbackMode).toHaveBeenCalled();
  });

  it('completes analysis workflow successfully', async () => {
    const mockStream = {
      getTracks: vi.fn().mockReturnValue([
        { stop: vi.fn() }
      ])
    } as unknown as MediaStream;

    const mockAnalysis = {
      fieldSpotDetected: true,
      fieldSpotColor: 'yellow' as const,
      fieldSpotConfidence: 0.8,
      stemAreaDetected: true,
      stemCondition: 'dry' as const,
      surfaceQuality: 'good' as const,
      analysisConfidence: 0.85,
      recommendations: ['Excellent! Yellow field spot indicates peak ripeness.']
    };

    vi.mocked(cameraService.startCamera).mockResolvedValue(mockStream);
    vi.mocked(cameraService.captureImage).mockReturnValue('data:image/jpeg;base64,mock');
    vi.mocked(cameraService.analyzeImage).mockResolvedValue(mockAnalysis);

    render(
      <CameraWorkflow
        onAnalysisComplete={mockOnAnalysisComplete}
        onFallbackMode={mockOnFallbackMode}
      />
    );

    // Start camera
    await waitFor(() => {
      expect(screen.getByText('Start Camera')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Start Camera'));

    // Wait for capture screen
    await waitFor(() => {
      expect(screen.getByText('Positioning Guide')).toBeInTheDocument();
    });

    // Find capture button by its distinctive styling (white button with green circle)
    const captureButtons = screen.getAllByRole('button');
    const captureButton = captureButtons.find(button => 
      button.className.includes('bg-white') && button.className.includes('w-16 h-16')
    );
    
    expect(captureButton).toBeDefined();
    fireEvent.click(captureButton!);

    // Wait for results screen
    await waitFor(() => {
      expect(screen.getByText('Visual Analysis Results')).toBeInTheDocument();
    }, { timeout: 5000 });

    // Accept results
    const acceptButton = screen.getByText('Accept Results');
    fireEvent.click(acceptButton);

    expect(mockOnAnalysisComplete).toHaveBeenCalledWith(mockAnalysis);
  });

  it('allows retaking photo from results screen', async () => {
    const mockStream = {
      getTracks: vi.fn().mockReturnValue([
        { stop: vi.fn() }
      ])
    } as unknown as MediaStream;

    const mockAnalysis = {
      fieldSpotDetected: false,
      fieldSpotColor: 'unknown' as const,
      fieldSpotConfidence: 0.2,
      stemAreaDetected: false,
      stemCondition: 'unknown' as const,
      surfaceQuality: 'unknown' as const,
      analysisConfidence: 0.3,
      recommendations: ['Try improving lighting or getting closer for better analysis.']
    };

    vi.mocked(cameraService.startCamera).mockResolvedValue(mockStream);
    vi.mocked(cameraService.captureImage).mockReturnValue('data:image/jpeg;base64,mock');
    vi.mocked(cameraService.analyzeImage).mockResolvedValue(mockAnalysis);

    render(
      <CameraWorkflow
        onAnalysisComplete={mockOnAnalysisComplete}
        onFallbackMode={mockOnFallbackMode}
      />
    );

    // Navigate to results (simplified for test)
    await waitFor(() => {
      expect(screen.getByText('Start Camera')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Start Camera'));

    await waitFor(() => {
      expect(screen.getByText('Positioning Guide')).toBeInTheDocument();
    });

    // Find and click capture button
    const captureButtons = screen.getAllByRole('button');
    const captureButton = captureButtons.find(button => 
      button.className.includes('bg-white') && button.className.includes('w-16 h-16')
    );
    fireEvent.click(captureButton!);

    await waitFor(() => {
      expect(screen.getByText('Visual Analysis Results')).toBeInTheDocument();
    }, { timeout: 5000 });

    // Retake photo
    const retakeButton = screen.getByText('Retake Photo');
    fireEvent.click(retakeButton);

    // Should return to capture screen
    await waitFor(() => {
      expect(screen.getByText('Positioning Guide')).toBeInTheDocument();
    });
  });

  it('cleans up camera stream on unmount', () => {
    const mockStream = {
      getTracks: vi.fn().mockReturnValue([
        { stop: vi.fn() }
      ])
    } as unknown as MediaStream;

    const { unmount } = render(
      <CameraWorkflow
        onAnalysisComplete={mockOnAnalysisComplete}
        onFallbackMode={mockOnFallbackMode}
      />
    );

    // Simulate having a stream
    vi.mocked(cameraService.startCamera).mockResolvedValue(mockStream);

    unmount();

    expect(cameraService.stopCamera).toHaveBeenCalled();
  });
});
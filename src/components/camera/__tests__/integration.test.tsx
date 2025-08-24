// Integration test for camera functionality

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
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

describe('Camera Integration', () => {
  const mockOnAnalysisComplete = vi.fn();
  const mockOnFallbackMode = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('integrates camera service with workflow components', async () => {
    // Mock successful camera setup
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

    const mockStream = {
      getTracks: vi.fn().mockReturnValue([{ stop: vi.fn() }])
    } as unknown as MediaStream;

    vi.mocked(cameraService.startCamera).mockResolvedValue(mockStream);

    render(
      <CameraWorkflow
        onAnalysisComplete={mockOnAnalysisComplete}
        onFallbackMode={mockOnFallbackMode}
      />
    );

    // Verify initial state
    await waitFor(() => {
      expect(screen.getByText('Camera Ready')).toBeInTheDocument();
    });

    // Verify camera service methods are called
    expect(cameraService.checkPermissions).toHaveBeenCalled();
    expect(cameraService.checkCapabilities).toHaveBeenCalled();

    // Start camera
    fireEvent.click(screen.getByText('Start Camera'));

    await waitFor(() => {
      expect(cameraService.startCamera).toHaveBeenCalledWith({
        facingMode: 'environment',
        width: 1280,
        height: 720
      });
    });
  });

  it('handles camera analysis workflow', async () => {
    // Setup successful camera workflow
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

    const mockStream = {
      getTracks: vi.fn().mockReturnValue([{ stop: vi.fn() }])
    } as unknown as MediaStream;

    const mockAnalysis = {
      fieldSpotDetected: true,
      fieldSpotColor: 'yellow' as const,
      fieldSpotConfidence: 0.9,
      stemAreaDetected: true,
      stemCondition: 'dry' as const,
      surfaceQuality: 'good' as const,
      analysisConfidence: 0.85,
      recommendations: ['Excellent! Yellow field spot indicates peak ripeness.']
    };

    vi.mocked(cameraService.startCamera).mockResolvedValue(mockStream);
    vi.mocked(cameraService.captureImage).mockReturnValue('data:image/jpeg;base64,test');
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

    // Wait for capture interface
    await waitFor(() => {
      expect(screen.getByText('Positioning Guide')).toBeInTheDocument();
    });

    // Find and click capture button
    const buttons = screen.getAllByRole('button');
    const captureButton = buttons.find(btn => 
      btn.className.includes('bg-white') && btn.className.includes('w-16')
    );
    
    expect(captureButton).toBeDefined();
    fireEvent.click(captureButton!);

    // Wait for analysis results
    await waitFor(() => {
      expect(screen.getByText('Visual Analysis Results')).toBeInTheDocument();
    }, { timeout: 5000 });

    // Verify analysis was performed
    expect(cameraService.captureImage).toHaveBeenCalled();
    expect(cameraService.analyzeImage).toHaveBeenCalledWith('data:image/jpeg;base64,test');

    // Accept results
    fireEvent.click(screen.getByText('Accept Results'));

    // Verify callback was called with analysis
    expect(mockOnAnalysisComplete).toHaveBeenCalledWith(mockAnalysis);
  });

  it('provides fallback when camera is unavailable', async () => {
    // Mock no camera available
    vi.mocked(cameraService.checkPermissions).mockResolvedValue({
      granted: false,
      denied: false,
      prompt: true
    });
    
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

    // Should show no camera available message
    await waitFor(() => {
      expect(screen.getByText('No Camera Available')).toBeInTheDocument();
    });

    // Click fallback button
    fireEvent.click(screen.getByText('Use Manual Assessment'));

    // Verify fallback callback was called
    expect(mockOnFallbackMode).toHaveBeenCalled();
  });
});
// Camera and visual analysis types

export interface CameraPermissionState {
  granted: boolean;
  denied: boolean;
  prompt: boolean;
}

export interface CameraCapabilities {
  hasCamera: boolean;
  supportsFacingMode: boolean;
  supportsFlash: boolean;
}

export interface VisualAnalysisResult {
  fieldSpotDetected: boolean;
  fieldSpotColor: 'yellow' | 'white' | 'cream' | 'unknown';
  fieldSpotConfidence: number; // 0-1
  stemAreaDetected: boolean;
  stemCondition: 'dry' | 'green' | 'missing' | 'unknown';
  surfaceQuality: 'good' | 'poor' | 'unknown';
  analysisConfidence: number; // 0-1
  recommendations: string[];
}

export interface CameraError {
  type: 'permission' | 'hardware' | 'lighting' | 'processing';
  message: string;
  recoverable: boolean;
}

export interface ImageCaptureOptions {
  width?: number;
  height?: number;
  quality?: number;
  facingMode?: 'user' | 'environment';
}
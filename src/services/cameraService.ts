// Camera service for accessing device camera and basic image analysis

import { 
  CameraPermissionState, 
  CameraCapabilities, 
  VisualAnalysisResult, 
  CameraError, 
  ImageCaptureOptions 
} from '../types/camera';
import { errorHandlingService } from './errorHandling';
import { announceToScreenReader } from '../utils/accessibility';

export class CameraService {
  private stream: MediaStream | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private context: CanvasRenderingContext2D | null = null;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d');
  }

  /**
   * Check camera permission status
   */
  async checkPermissions(): Promise<CameraPermissionState> {
    try {
      const result = await navigator.permissions.query({ name: 'camera' as PermissionName });
      return {
        granted: result.state === 'granted',
        denied: result.state === 'denied',
        prompt: result.state === 'prompt'
      };
    } catch (error) {
      // Fallback for browsers that don't support permissions API
      return {
        granted: false,
        denied: false,
        prompt: true
      };
    }
  }

  /**
   * Check device camera capabilities
   */
  async checkCapabilities(): Promise<CameraCapabilities> {
    const hasCamera = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    
    if (!hasCamera) {
      return {
        hasCamera: false,
        supportsFacingMode: false,
        supportsFlash: false
      };
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      
      return {
        hasCamera: videoDevices.length > 0,
        supportsFacingMode: videoDevices.length > 1,
        supportsFlash: false // Flash detection would require more complex logic
      };
    } catch (error) {
      return {
        hasCamera: true, // Assume camera exists if we can't enumerate
        supportsFacingMode: false,
        supportsFlash: false
      };
    }
  }

  /**
   * Request camera access and start video stream
   */
  async startCamera(options: ImageCaptureOptions = {}): Promise<MediaStream> {
    try {
      const constraints: MediaStreamConstraints = {
        video: {
          width: options.width || 1280,
          height: options.height || 720,
          facingMode: options.facingMode || 'environment'
        }
      };

      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      return this.stream;
    } catch (error) {
      const cameraError: CameraError = this.handleCameraError(error);
      throw cameraError;
    }
  }

  /**
   * Stop camera stream and release resources
   */
  stopCamera(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
  }

  /**
   * Capture image from video stream
   */
  captureImage(videoElement: HTMLVideoElement, options: ImageCaptureOptions = {}): string {
    if (!this.canvas || !this.context) {
      throw new Error('Canvas not initialized');
    }

    const width = options.width || videoElement.videoWidth;
    const height = options.height || videoElement.videoHeight;

    this.canvas.width = width;
    this.canvas.height = height;

    this.context.drawImage(videoElement, 0, 0, width, height);
    
    const quality = options.quality || 0.8;
    return this.canvas.toDataURL('image/jpeg', quality);
  }

  /**
   * Analyze captured image for watermelon features
   */
  async analyzeImage(imageData: string): Promise<VisualAnalysisResult> {
    if (!this.canvas || !this.context) {
      throw new Error('Canvas not initialized');
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.canvas!.width = img.width;
        this.canvas!.height = img.height;
        this.context!.drawImage(img, 0, 0);

        const analysis = this.performImageAnalysis();
        resolve(analysis);
      };
      img.src = imageData;
    });
  }

  /**
   * Perform basic image analysis using Canvas API
   */
  private performImageAnalysis(): VisualAnalysisResult {
    if (!this.canvas || !this.context) {
      throw new Error('Canvas not initialized');
    }

    const imageData = this.context.getImageData(0, 0, this.canvas.width, this.canvas.height);
    const data = imageData.data;

    // Analyze bottom portion of image for field spot (ground spot)
    const fieldSpotAnalysis = this.analyzeFieldSpot(data, this.canvas.width, this.canvas.height);
    
    // Analyze top portion for stem area
    const stemAnalysis = this.analyzeStemArea(data, this.canvas.width, this.canvas.height);

    // Generate recommendations based on analysis
    const recommendations = this.generateVisualRecommendations(fieldSpotAnalysis, stemAnalysis);

    return {
      fieldSpotDetected: fieldSpotAnalysis.detected,
      fieldSpotColor: fieldSpotAnalysis.color,
      fieldSpotConfidence: fieldSpotAnalysis.confidence,
      stemAreaDetected: stemAnalysis.detected,
      stemCondition: stemAnalysis.condition,
      surfaceQuality: this.assessSurfaceQuality(data),
      analysisConfidence: Math.min(fieldSpotAnalysis.confidence, stemAnalysis.confidence),
      recommendations
    };
  }

  /**
   * Analyze field spot (ground spot) color and characteristics
   */
  private analyzeFieldSpot(data: Uint8ClampedArray, width: number, height: number) {
    // Focus on bottom 30% of image where field spot typically appears
    const startY = Math.floor(height * 0.7);
    const endY = height;
    const centerX = Math.floor(width / 2);
    const searchRadius = Math.floor(width * 0.3);

    let totalR = 0, totalG = 0, totalB = 0;
    let pixelCount = 0;

    // Sample pixels in the field spot area
    for (let y = startY; y < endY; y++) {
      for (let x = centerX - searchRadius; x < centerX + searchRadius; x++) {
        if (x >= 0 && x < width) {
          const index = (y * width + x) * 4;
          totalR += data[index];
          totalG += data[index + 1];
          totalB += data[index + 2];
          pixelCount++;
        }
      }
    }

    if (pixelCount === 0) {
      return { detected: false, color: 'unknown' as const, confidence: 0 };
    }

    const avgR = totalR / pixelCount;
    const avgG = totalG / pixelCount;
    const avgB = totalB / pixelCount;

    // Determine field spot color based on RGB values
    const color = this.classifyFieldSpotColor(avgR, avgG, avgB);
    const confidence = this.calculateColorConfidence(avgR, avgG, avgB, color);

    return {
      detected: confidence > 0.3,
      color,
      confidence
    };
  }

  /**
   * Classify field spot color based on RGB values
   */
  private classifyFieldSpotColor(r: number, g: number, b: number): 'yellow' | 'white' | 'cream' | 'unknown' {
    // Yellow field spot (best indicator)
    if (r > 200 && g > 180 && b < 150 && r > g && g > b) {
      return 'yellow';
    }
    
    // Cream field spot (good indicator)
    if (r > 220 && g > 200 && b > 160 && Math.abs(r - g) < 30) {
      return 'cream';
    }
    
    // White field spot (less ideal)
    if (r > 230 && g > 230 && b > 230) {
      return 'white';
    }

    return 'unknown';
  }

  /**
   * Calculate confidence score for color classification
   */
  private calculateColorConfidence(r: number, g: number, b: number, color: string): number {
    switch (color) {
      case 'yellow':
        // Higher confidence for more saturated yellow
        const yellowSaturation = (r - b) / 255;
        return Math.min(yellowSaturation * 2, 1);
      
      case 'cream':
        // Confidence based on color balance
        const creamBalance = 1 - (Math.abs(r - g) + Math.abs(g - b)) / 255;
        return creamBalance * 0.8;
      
      case 'white':
        // Lower confidence for white (less distinctive)
        const whiteness = Math.min(r, g, b) / 255;
        return whiteness * 0.6;
      
      default:
        return 0;
    }
  }

  /**
   * Analyze stem area for condition indicators
   */
  private analyzeStemArea(data: Uint8ClampedArray, width: number, height: number) {
    // Focus on top 20% of image where stem typically appears
    const endY = Math.floor(height * 0.2);
    const centerX = Math.floor(width / 2);
    const searchRadius = Math.floor(width * 0.2);

    let greenPixels = 0;
    let brownPixels = 0;
    let totalPixels = 0;

    for (let y = 0; y < endY; y++) {
      for (let x = centerX - searchRadius; x < centerX + searchRadius; x++) {
        if (x >= 0 && x < width) {
          const index = (y * width + x) * 4;
          const r = data[index];
          const g = data[index + 1];
          const b = data[index + 2];

          if (this.isGreenish(r, g, b)) greenPixels++;
          if (this.isBrownish(r, g, b)) brownPixels++;
          totalPixels++;
        }
      }
    }

    const greenRatio = greenPixels / totalPixels;
    const brownRatio = brownPixels / totalPixels;

    let condition: 'dry' | 'green' | 'missing' | 'unknown' = 'unknown';
    let confidence = 0;

    if (brownRatio > 0.1) {
      condition = 'dry';
      confidence = Math.min(brownRatio * 3, 1);
    } else if (greenRatio > 0.05) {
      condition = 'green';
      confidence = Math.min(greenRatio * 5, 1);
    } else {
      condition = 'missing';
      confidence = 0.5;
    }

    return {
      detected: confidence > 0.3,
      condition,
      confidence
    };
  }

  /**
   * Check if RGB values represent greenish color
   */
  private isGreenish(r: number, g: number, b: number): boolean {
    return g > r && g > b && g > 100;
  }

  /**
   * Check if RGB values represent brownish color
   */
  private isBrownish(r: number, g: number, b: number): boolean {
    return r > 100 && g > 60 && b < 80 && r > g && g > b;
  }

  /**
   * Assess overall surface quality
   */
  private assessSurfaceQuality(data: Uint8ClampedArray): 'good' | 'poor' | 'unknown' {
    // Simple assessment based on color variance (uniformity)
    let variance = 0;
    const sampleSize = Math.min(data.length / 4, 10000); // Sample up to 10k pixels
    const step = Math.floor((data.length / 4) / sampleSize);

    let prevR = data[0], prevG = data[1], prevB = data[2];

    for (let i = step * 4; i < data.length; i += step * 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      variance += Math.abs(r - prevR) + Math.abs(g - prevG) + Math.abs(b - prevB);
      prevR = r; prevG = g; prevB = b;
    }

    const avgVariance = variance / sampleSize;
    
    if (avgVariance < 30) return 'good';
    if (avgVariance > 60) return 'poor';
    return 'unknown';
  }

  /**
   * Generate recommendations based on visual analysis
   */
  private generateVisualRecommendations(fieldSpot: any, stem: any): string[] {
    const recommendations: string[] = [];

    if (fieldSpot.color === 'yellow') {
      recommendations.push('Excellent! Yellow field spot indicates peak ripeness.');
    } else if (fieldSpot.color === 'cream') {
      recommendations.push('Good field spot color. This watermelon should be ripe.');
    } else if (fieldSpot.color === 'white') {
      recommendations.push('White field spot may indicate the watermelon was picked too early.');
    } else {
      recommendations.push('Try to get a clearer view of the field spot (ground spot) area.');
    }

    if (stem.condition === 'dry') {
      recommendations.push('Dry stem is a good sign of ripeness.');
    } else if (stem.condition === 'green') {
      recommendations.push('Green stem may indicate the watermelon was picked too early.');
    }

    if (fieldSpot.confidence < 0.5 || stem.confidence < 0.5) {
      recommendations.push('Try improving lighting or getting closer for better analysis.');
    }

    return recommendations;
  }

  /**
   * Handle camera-related errors with comprehensive error handling
   */
  private handleCameraError(error: any): CameraError {
    // Use the error handling service for consistent error processing
    const appError = errorHandlingService.handleMediaError(error, 'camera');
    
    // Convert to CameraError format for backward compatibility
    const cameraError: CameraError = {
      type: appError.type === 'permission' ? 'permission' : 'hardware',
      message: appError.userMessage,
      recoverable: appError.recoverable
    };

    // Announce error to screen readers for accessibility
    announceToScreenReader(
      `Camera error: ${cameraError.message}`,
      appError.severity === 'high' ? 'assertive' : 'polite'
    );

    return cameraError;
  }

  /**
   * Cleanup resources
   */
  dispose(): void {
    this.stopCamera();
    this.canvas = null;
    this.context = null;
  }
}

export const cameraService = new CameraService();
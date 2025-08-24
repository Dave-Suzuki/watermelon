// Main camera workflow component that orchestrates the visual analysis process

import React, { useState, useEffect } from 'react';
import { CameraAccess } from './CameraAccess';
import { ImageCapture } from './ImageCapture';
import { VisualAnalysisResults } from './VisualAnalysisResults';
import { cameraService } from '../../services/cameraService';
import { VisualAnalysisResult, CameraError } from '../../types/camera';

type WorkflowStep = 'access' | 'capture' | 'results' | 'fallback';

interface CameraWorkflowProps {
  onAnalysisComplete?: (analysis: VisualAnalysisResult) => void;
  onFallbackMode?: () => void;
  onComplete?: (visualCriteria: any) => void;
  onCancel?: () => void;
  userPreferences?: any;
}

export const CameraWorkflow: React.FC<CameraWorkflowProps> = ({
  onAnalysisComplete,
  onFallbackMode,
  onComplete,
  onCancel,
  userPreferences
}) => {
  const [currentStep, setCurrentStep] = useState<WorkflowStep>('access');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<VisualAnalysisResult | null>(null);
  const [error, setError] = useState<CameraError | null>(null);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (stream) {
        cameraService.stopCamera();
      }
    };
  }, [stream]);

  const handleStreamReady = (mediaStream: MediaStream) => {
    setStream(mediaStream);
    setCurrentStep('capture');
    setError(null);
  };

  const handleCameraError = (cameraError: CameraError) => {
    setError(cameraError);
    if (!cameraError.recoverable) {
      setCurrentStep('fallback');
    }
  };

  const handlePermissionDenied = () => {
    setCurrentStep('fallback');
  };

  const handleCapture = (imageData: string, analysis: VisualAnalysisResult) => {
    setCapturedImage(imageData);
    setAnalysisResult(analysis);
    setCurrentStep('results');
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setAnalysisResult(null);
    setCurrentStep('capture');
  };

  const handleAcceptResults = (analysis: VisualAnalysisResult) => {
    // Stop camera stream before completing
    if (stream) {
      cameraService.stopCamera();
      setStream(null);
    }
    
    // Convert analysis to visual criteria format for assessment workflow
    if (onComplete) {
      const visualCriteria = {
        fieldSpotColor: analysis.fieldSpotColor || 'cream',
        stemCondition: analysis.stemCondition || 'dry',
        surfacePattern: analysis.surfaceQuality === 'good' ? 'uniform' : 'irregular',
        shape: analysis.analysisConfidence > 0.7 ? 'symmetrical' : 'irregular',
        skinFirmness: analysis.surfaceQuality === 'good' ? 'firm' : 'soft'
      };
      onComplete(visualCriteria);
    } else if (onAnalysisComplete) {
      onAnalysisComplete(analysis);
    }
  };

  const handleBackToAccess = () => {
    if (stream) {
      cameraService.stopCamera();
      setStream(null);
    }
    setCapturedImage(null);
    setAnalysisResult(null);
    setCurrentStep('access');
  };

  const handleUseFallback = () => {
    if (stream) {
      cameraService.stopCamera();
      setStream(null);
    }
    if (onFallbackMode) {
      onFallbackMode();
    } else if (onCancel) {
      onCancel();
    }
  };

  // Render fallback mode
  if (currentStep === 'fallback') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-gray-50">
        <div className="text-center max-w-md">
          <div className="mb-6">
            <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Manual Assessment Mode</h2>
          
          <p className="text-gray-600 mb-6">
            Camera analysis is not available. You can still assess your watermelon using our manual checklist and visual guides.
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-blue-800 mb-2">What to look for:</h3>
            <ul className="text-sm text-blue-700 space-y-1 text-left">
              <li>• <strong>Field spot:</strong> Look for a yellow or cream-colored patch where the watermelon sat on the ground</li>
              <li>• <strong>Stem:</strong> A dry, brown stem indicates ripeness</li>
              <li>• <strong>Surface:</strong> Should be uniform with a matte finish</li>
              <li>• <strong>Shape:</strong> Look for symmetrical, well-proportioned melons</li>
            </ul>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleUseFallback}
              className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 transition-colors font-medium"
            >
              Continue with Manual Assessment
            </button>
            
            <button
              onClick={() => setCurrentStep('access')}
              className="w-full bg-gray-600 text-white py-3 px-4 rounded-md hover:bg-gray-700 transition-colors font-medium"
            >
              Try Camera Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render current workflow step
  switch (currentStep) {
    case 'access':
      return (
        <CameraAccess
          onStreamReady={handleStreamReady}
          onError={handleCameraError}
          onPermissionDenied={handlePermissionDenied}
        />
      );

    case 'capture':
      return stream ? (
        <ImageCapture
          stream={stream}
          onCapture={handleCapture}
          onBack={handleBackToAccess}
        />
      ) : (
        <div className="h-full flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Initializing camera...</p>
          </div>
        </div>
      );

    case 'results':
      return capturedImage && analysisResult ? (
        <VisualAnalysisResults
          imageData={capturedImage}
          analysis={analysisResult}
          onRetake={handleRetake}
          onAccept={handleAcceptResults}
        />
      ) : (
        <div className="h-full flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Processing results...</p>
          </div>
        </div>
      );

    default:
      return (
        <div className="h-full flex items-center justify-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      );
  }
};
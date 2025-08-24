// Image capture interface with overlay guides for watermelon positioning

import React, { useRef, useEffect, useState } from 'react';
import { cameraService } from '../../services/cameraService';
import { VisualAnalysisResult } from '../../types/camera';

interface ImageCaptureProps {
  stream: MediaStream;
  onCapture: (imageData: string, analysis: VisualAnalysisResult) => void;
  onBack: () => void;
}

export const ImageCapture: React.FC<ImageCaptureProps> = ({
  stream,
  onCapture,
  onBack
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showGuides, setShowGuides] = useState(true);
  const [captureError, setCaptureError] = useState<string | null>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }

    return () => {
      // Cleanup is handled by parent component
    };
  }, [stream]);

  const handleCapture = async () => {
    if (!videoRef.current) return;

    setIsAnalyzing(true);
    setCaptureError(null);

    try {
      // Capture image from video
      const imageData = cameraService.captureImage(videoRef.current, {
        quality: 0.8
      });

      // Analyze the captured image
      const analysis = await cameraService.analyzeImage(imageData);

      onCapture(imageData, analysis);
    } catch (error) {
      console.error('Error capturing/analyzing image:', error);
      setCaptureError('Failed to capture or analyze image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleGuides = () => {
    setShowGuides(!showGuides);
  };

  return (
    <div className="relative h-full flex flex-col bg-black">
      {/* Video container with overlay */}
      <div className="relative flex-1 flex items-center justify-center">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="max-w-full max-h-full object-contain"
        />
        
        {/* Overlay guides */}
        {showGuides && (
          <div className="absolute inset-0 pointer-events-none">
            {/* Center circle guide for watermelon positioning */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                {/* Main positioning circle */}
                <div className="w-64 h-64 border-2 border-white border-dashed rounded-full opacity-70"></div>
                
                {/* Field spot indicator (bottom) */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                  <div className="w-16 h-8 border-2 border-yellow-400 rounded-full opacity-80"></div>
                  <div className="text-yellow-400 text-xs text-center mt-1 font-medium">
                    Field Spot
                  </div>
                </div>
                
                {/* Stem indicator (top) */}
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                  <div className="w-8 h-8 border-2 border-green-400 rounded-full opacity-80"></div>
                  <div className="text-green-400 text-xs text-center mt-1 font-medium">
                    Stem
                  </div>
                </div>
              </div>
            </div>
            
            {/* Instructions overlay */}
            <div className="absolute top-4 left-4 right-4">
              <div className="bg-black bg-opacity-50 rounded-lg p-3">
                <h3 className="text-white font-medium mb-2">Positioning Guide</h3>
                <ul className="text-white text-sm space-y-1">
                  <li>• Center the watermelon in the circle</li>
                  <li>• Ensure good lighting on the surface</li>
                  <li>• Show the field spot (ground spot) at bottom</li>
                  <li>• Include the stem area at top if visible</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Error message */}
      {captureError && (
        <div className="absolute top-1/2 left-4 right-4 transform -translate-y-1/2">
          <div className="bg-red-600 text-white p-4 rounded-lg">
            <p className="text-center">{captureError}</p>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="bg-black bg-opacity-80 p-4">
        <div className="flex items-center justify-between max-w-md mx-auto">
          {/* Back button */}
          <button
            onClick={onBack}
            className="flex items-center justify-center w-12 h-12 bg-gray-600 rounded-full hover:bg-gray-700 transition-colors"
            disabled={isAnalyzing}
          >
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Capture button */}
          <button
            onClick={handleCapture}
            disabled={isAnalyzing}
            className="flex items-center justify-center w-16 h-16 bg-white rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAnalyzing ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            ) : (
              <div className="w-12 h-12 bg-green-600 rounded-full"></div>
            )}
          </button>

          {/* Toggle guides button */}
          <button
            onClick={toggleGuides}
            className="flex items-center justify-center w-12 h-12 bg-gray-600 rounded-full hover:bg-gray-700 transition-colors"
            disabled={isAnalyzing}
          >
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </button>
        </div>

        {/* Status text */}
        <div className="text-center mt-3">
          {isAnalyzing ? (
            <p className="text-white text-sm">Analyzing image...</p>
          ) : (
            <p className="text-gray-300 text-sm">Tap the white button to capture and analyze</p>
          )}
        </div>
      </div>
    </div>
  );
};
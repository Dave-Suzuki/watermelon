// Camera access component with permission handling and fallback modes

import React, { useState, useEffect, useRef } from 'react';
import { cameraService } from '../../services/cameraService';
import { CameraPermissionState, CameraCapabilities, CameraError } from '../../types/camera';

interface CameraAccessProps {
  onStreamReady: (stream: MediaStream) => void;
  onError: (error: CameraError) => void;
  onPermissionDenied: () => void;
}

export const CameraAccess: React.FC<CameraAccessProps> = ({
  onStreamReady,
  onError,
  onPermissionDenied
}) => {
  const [permissionState, setPermissionState] = useState<CameraPermissionState | null>(null);
  const [capabilities, setCapabilities] = useState<CameraCapabilities | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<CameraError | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    checkCameraStatus();

    return () => {
      mountedRef.current = false;
      cameraService.stopCamera();
    };
  }, []);

  const checkCameraStatus = async () => {
    try {
      const [permissions, caps] = await Promise.all([
        cameraService.checkPermissions(),
        cameraService.checkCapabilities()
      ]);

      if (mountedRef.current) {
        setPermissionState(permissions);
        setCapabilities(caps);
      }
    } catch (err) {
      console.error('Error checking camera status:', err);
    }
  };

  const requestCameraAccess = async () => {
    if (!capabilities?.hasCamera) {
      const error: CameraError = {
        type: 'hardware',
        message: 'No camera available on this device',
        recoverable: false
      };
      setError(error);
      onError(error);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const stream = await cameraService.startCamera({
        facingMode: 'environment', // Use back camera for better watermelon photos
        width: 1280,
        height: 720
      });

      if (mountedRef.current) {
        setIsLoading(false);
        onStreamReady(stream);
      }
    } catch (err) {
      if (mountedRef.current) {
        setIsLoading(false);
        const cameraError = err as CameraError;
        setError(cameraError);
        
        if (cameraError.type === 'permission') {
          onPermissionDenied();
        } else {
          onError(cameraError);
        }
      }
    }
  };

  if (!capabilities) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <span className="ml-3 text-gray-600">Checking camera availability...</span>
      </div>
    );
  }

  if (!capabilities.hasCamera) {
    return (
      <div className="text-center p-8">
        <div className="mb-4">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Camera Available</h3>
        <p className="text-gray-600 mb-4">
          This device doesn't have a camera or camera access is not supported in this browser.
        </p>
        <button
          onClick={onPermissionDenied}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Use Manual Assessment
        </button>
      </div>
    );
  }

  if (permissionState?.denied) {
    return (
      <div className="text-center p-8">
        <div className="mb-4">
          <svg className="mx-auto h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Camera Access Denied</h3>
        <p className="text-gray-600 mb-4">
          Camera permissions have been denied. To use visual analysis, please enable camera access in your browser settings.
        </p>
        <div className="space-y-2">
          <button
            onClick={requestCameraAccess}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors mr-2"
          >
            Try Again
          </button>
          <button
            onClick={onPermissionDenied}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
          >
            Use Manual Assessment
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <div className="mb-4">
          <svg className="mx-auto h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Camera Error</h3>
        <p className="text-gray-600 mb-4">{error.message}</p>
        <div className="space-y-2">
          {error.recoverable && (
            <button
              onClick={requestCameraAccess}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors mr-2"
            >
              Try Again
            </button>
          )}
          <button
            onClick={onPermissionDenied}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
          >
            Use Manual Assessment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center p-8">
      <div className="mb-4">
        <svg className="mx-auto h-12 w-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">Camera Ready</h3>
      <p className="text-gray-600 mb-6">
        Use your camera to analyze watermelon visual indicators like field spot color and stem condition.
      </p>
      
      {isLoading ? (
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
          <span className="ml-2 text-gray-600">Starting camera...</span>
        </div>
      ) : (
        <button
          onClick={requestCameraAccess}
          className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 transition-colors text-lg font-medium"
        >
          Start Camera
        </button>
      )}
    </div>
  );
};
import React, { useState, useEffect, useCallback } from 'react';
import { soundService } from '../../services/soundService';
import { SoundAnalysisResult, AudioRecordingState } from '../../types/sound';
import { SoundRecording } from './SoundRecording';
import { SoundAnalysisResults } from './SoundAnalysisResults';
import { SoundInstructions } from './SoundInstructions';

interface SoundWorkflowProps {
  onComplete?: (result: SoundAnalysisResult | any) => void;
  onError?: (error: string) => void;
  onCancel?: () => void;
  userPreferences?: any;
}

export const SoundWorkflow: React.FC<SoundWorkflowProps> = ({ onComplete, onError, onCancel, userPreferences }) => {
  const [step, setStep] = useState<'instructions' | 'recording' | 'results'>('instructions');
  const [recordingState, setRecordingState] = useState<AudioRecordingState>({
    isRecording: false,
    isAnalyzing: false,
    hasPermission: false,
    error: null,
    recordingDuration: 0
  });
  const [analysisResult, setAnalysisResult] = useState<SoundAnalysisResult | null>(null);

  // Check microphone permission on mount
  useEffect(() => {
    checkMicrophonePermission();
  }, []);

  const checkMicrophonePermission = async () => {
    try {
      const hasPermission = await soundService.requestMicrophonePermission();
      setRecordingState(prev => ({ ...prev, hasPermission, error: null }));
    } catch (error) {
      const errorMessage = 'Microphone access is required for sound analysis';
      setRecordingState(prev => ({ ...prev, hasPermission: false, error: errorMessage }));
      onError?.(errorMessage);
    }
  };

  const handleStartRecording = async () => {
    try {
      setRecordingState(prev => ({ ...prev, isRecording: true, error: null }));
      await soundService.startRecording();
      setStep('recording');
    } catch (error) {
      const errorMessage = `Failed to start recording: ${error}`;
      setRecordingState(prev => ({ 
        ...prev, 
        isRecording: false, 
        error: errorMessage 
      }));
      onError?.(errorMessage);
    }
  };

  const handleStopRecording = async () => {
    try {
      setRecordingState(prev => ({ ...prev, isRecording: false, isAnalyzing: true }));
      
      const audioBlob = await soundService.stopRecording();
      const result = await soundService.analyzeSound(audioBlob);
      
      setAnalysisResult(result);
      setRecordingState(prev => ({ ...prev, isAnalyzing: false }));
      setStep('results');
      
      // Convert to sound criteria format for assessment workflow
      const soundCriteria = {
        tapSoundType: result.tapSoundType || 'hollow',
        resonanceQuality: result.resonanceQuality || 5,
        frequencyPattern: result.frequencyPattern || [150, 250, 350, 450]
      };
      
      onComplete?.(soundCriteria);
    } catch (error) {
      const errorMessage = `Analysis failed: ${error}`;
      setRecordingState(prev => ({ 
        ...prev, 
        isRecording: false, 
        isAnalyzing: false, 
        error: errorMessage 
      }));
      onError?.(errorMessage);
    }
  };

  const handleRetry = () => {
    setStep('instructions');
    setAnalysisResult(null);
    setRecordingState(prev => ({ 
      ...prev, 
      error: null, 
      recordingDuration: 0 
    }));
  };

  const handlePermissionRetry = () => {
    checkMicrophonePermission();
  };

  if (!recordingState.hasPermission) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Microphone Access Required</h3>
          <p className="text-gray-600 mb-4">
            To analyze watermelon sounds, we need access to your device's microphone.
          </p>
          {recordingState.error && (
            <p className="text-red-600 text-sm mb-4">{recordingState.error}</p>
          )}
          <button
            onClick={handlePermissionRetry}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Grant Permission
          </button>
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Alternative: Manual Assessment</h4>
            <p className="text-sm text-gray-600">
              You can still assess watermelons using visual and weight indicators without sound analysis.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      {step === 'instructions' && (
        <SoundInstructions 
          onStart={handleStartRecording}
          isLoading={recordingState.isRecording}
        />
      )}
      
      {step === 'recording' && (
        <SoundRecording
          recordingState={recordingState}
          onStop={handleStopRecording}
          onUpdateDuration={(duration) => 
            setRecordingState(prev => ({ ...prev, recordingDuration: duration }))
          }
        />
      )}
      
      {step === 'results' && analysisResult && (
        <SoundAnalysisResults
          result={analysisResult}
          onRetry={handleRetry}
        />
      )}
      
      {recordingState.error && step !== 'results' && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">{recordingState.error}</p>
          <button
            onClick={handleRetry}
            className="mt-2 text-red-600 hover:text-red-800 text-sm font-medium"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
};
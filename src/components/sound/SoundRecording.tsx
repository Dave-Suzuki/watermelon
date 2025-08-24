import React, { useEffect, useState, useRef } from 'react';
import { AudioRecordingState } from '../../types/sound';
import { soundService } from '../../services/soundService';

interface SoundRecordingProps {
  recordingState: AudioRecordingState;
  onStop: () => void;
  onUpdateDuration: (duration: number) => void;
}

export const SoundRecording: React.FC<SoundRecordingProps> = ({ 
  recordingState, 
  onStop, 
  onUpdateDuration 
}) => {
  const [audioLevel, setAudioLevel] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(3);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (recordingState.isRecording) {
      startTimer();
      startAudioLevelMonitoring();
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [recordingState.isRecording]);

  const startTimer = () => {
    let remaining = 3;
    setTimeRemaining(remaining);

    intervalRef.current = setInterval(() => {
      remaining -= 0.1;
      setTimeRemaining(Math.max(0, remaining));
      onUpdateDuration((3 - remaining) * 1000);

      if (remaining <= 0) {
        clearInterval(intervalRef.current!);
        onStop();
      }
    }, 100);
  };

  const startAudioLevelMonitoring = () => {
    const updateAudioLevel = () => {
      const level = soundService.getAudioLevel();
      setAudioLevel(level);
      
      if (recordingState.isRecording) {
        animationRef.current = requestAnimationFrame(updateAudioLevel);
      }
    };
    updateAudioLevel();
  };

  const progress = ((3 - timeRemaining) / 3) * 100;

  if (recordingState.isAnalyzing) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-lg text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
          <svg className="animate-spin w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Analyzing Sound...</h3>
        <p className="text-gray-600">
          Processing the audio to determine watermelon ripeness
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Recording in Progress</h2>
        <p className="text-gray-600">Tap the watermelon now!</p>
      </div>

      {/* Timer Display */}
      <div className="text-center mb-6">
        <div className="text-3xl font-bold text-blue-600 mb-2">
          {timeRemaining.toFixed(1)}s
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Audio Level Visualizer */}
      <div className="mb-6">
        <div className="text-center mb-2">
          <span className="text-sm text-gray-600">Audio Level</span>
        </div>
        <div className="flex items-center justify-center space-x-1">
          {Array.from({ length: 20 }, (_, i) => (
            <div
              key={i}
              className={`w-2 h-8 rounded-full transition-all duration-100 ${
                audioLevel * 20 > i 
                  ? audioLevel > 0.7 
                    ? 'bg-green-500' 
                    : audioLevel > 0.4 
                    ? 'bg-yellow-500' 
                    : 'bg-blue-500'
                  : 'bg-gray-200'
              }`}
              style={{
                height: `${Math.max(8, audioLevel * 20 > i ? 32 : 8)}px`
              }}
            ></div>
          ))}
        </div>
      </div>

      {/* Recording Instructions */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse mr-3"></div>
          <div>
            <h4 className="font-medium text-green-800 mb-1">Recording Active</h4>
            <p className="text-sm text-green-700">
              Tap the watermelon 2-3 times with your knuckles. The bars above show the sound level being detected.
            </p>
          </div>
        </div>
      </div>

      {/* Manual Stop Button */}
      <button
        onClick={onStop}
        className="w-full bg-red-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-red-700 transition-colors"
      >
        Stop Recording Early
      </button>
    </div>
  );
};
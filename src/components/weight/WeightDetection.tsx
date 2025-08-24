import React, { useEffect, useState, useRef } from 'react';
import { WeightComparisonState } from '../../types/weight';
import { weightService } from '../../services/weightService';

interface WeightDetectionProps {
  comparisonState: WeightComparisonState;
  onComplete: () => void;
  onUpdateDuration: (duration: number) => void;
}

export const WeightDetection: React.FC<WeightDetectionProps> = ({ 
  comparisonState, 
  onComplete, 
  onUpdateDuration 
}) => {
  const [motionLevel, setMotionLevel] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(5);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (comparisonState.isDetecting) {
      startTimer();
      startMotionLevelMonitoring();
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [comparisonState.isDetecting]);

  const startTimer = () => {
    let remaining = 5;
    setTimeRemaining(remaining);

    intervalRef.current = setInterval(() => {
      remaining -= 0.1;
      setTimeRemaining(Math.max(0, remaining));
      onUpdateDuration((5 - remaining) * 1000);

      if (remaining <= 0) {
        clearInterval(intervalRef.current!);
        onComplete();
      }
    }, 100);
  };

  const startMotionLevelMonitoring = () => {
    const updateMotionLevel = () => {
      const level = weightService.getCurrentMotionMagnitude();
      setMotionLevel(Math.min(level, 10)); // Cap at 10 for display
      
      if (comparisonState.isDetecting) {
        animationRef.current = requestAnimationFrame(updateMotionLevel);
      }
    };
    updateMotionLevel();
  };

  const progress = ((5 - timeRemaining) / 5) * 100;

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Detecting Weight</h2>
        <p className="text-gray-600">Lift the watermelon up and down</p>
      </div>

      {/* Timer Display */}
      <div className="text-center mb-6">
        <div className="text-3xl font-bold text-purple-600 mb-2">
          {timeRemaining.toFixed(1)}s
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-purple-600 h-2 rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Motion Level Visualizer */}
      <div className="mb-6">
        <div className="text-center mb-2">
          <span className="text-sm text-gray-600">Motion Level</span>
        </div>
        <div className="flex items-center justify-center space-x-1">
          {Array.from({ length: 20 }, (_, i) => (
            <div
              key={i}
              className={`w-2 h-8 rounded-full transition-all duration-100 ${
                motionLevel * 2 > i 
                  ? motionLevel > 5 
                    ? 'bg-purple-500' 
                    : motionLevel > 2 
                    ? 'bg-blue-500' 
                    : 'bg-green-500'
                  : 'bg-gray-200'
              }`}
              style={{
                height: `${Math.max(8, motionLevel * 2 > i ? 32 : 8)}px`
              }}
            ></div>
          ))}
        </div>
        <div className="text-center mt-2">
          <span className="text-xs text-gray-500">
            {motionLevel < 1 ? 'Too gentle' : motionLevel < 3 ? 'Good' : 'Strong motion'}
          </span>
        </div>
      </div>

      {/* Detection Instructions */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse mr-3"></div>
          <div>
            <h4 className="font-medium text-purple-800 mb-1">Detection Active</h4>
            <p className="text-sm text-purple-700">
              Lift the watermelon with your free hand. The motion bars show how much movement is detected.
            </p>
          </div>
        </div>
      </div>

      {/* Visual Guide */}
      <div className="flex justify-center mb-4">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-2 bg-green-100 rounded-full flex items-center justify-center">
            <svg 
              className={`w-10 h-10 text-green-600 transition-transform duration-300 ${
                motionLevel > 2 ? 'transform -translate-y-1' : ''
              }`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <p className="text-sm text-gray-600">
            {motionLevel > 2 ? 'Lifting detected!' : 'Lift the watermelon'}
          </p>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
        <div className="flex items-start">
          <svg className="w-4 h-4 text-yellow-600 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <div>
            <p className="text-xs text-yellow-700">
              <strong>Tip:</strong> Lift with steady, consistent motion. The app measures how much effort is needed to move the watermelon.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
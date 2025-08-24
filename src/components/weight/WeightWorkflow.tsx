import React, { useState, useEffect } from 'react';
import { weightService } from '../../services/weightService';
import { WeightAnalysisResult, WeightComparisonState, WatermelonWeightRanking } from '../../types/weight';
import { WeightInstructions } from './WeightInstructions';
import { WeightDetection } from './WeightDetection';
import { WeightAnalysisResults } from './WeightAnalysisResults';
import { ManualWeightComparison } from './ManualWeightComparison';

interface WeightWorkflowProps {
  onComplete?: (result: WeightAnalysisResult | any) => void;
  onError?: (error: string) => void;
  onCancel?: () => void;
  userPreferences?: any;
}

export const WeightWorkflow: React.FC<WeightWorkflowProps> = ({ onComplete, onError, onCancel, userPreferences }) => {
  const [step, setStep] = useState<'instructions' | 'detection' | 'manual' | 'results'>('instructions');
  const [comparisonState, setComparisonState] = useState<WeightComparisonState>({
    isDetecting: false,
    hasMotionPermission: false,
    error: null,
    currentWatermelon: null,
    comparedWatermelons: [],
    detectionDuration: 0
  });
  const [analysisResult, setAnalysisResult] = useState<WeightAnalysisResult | null>(null);
  const [useManualMode, setUseManualMode] = useState(false);

  // Check motion permission on mount
  useEffect(() => {
    checkMotionPermission();
  }, []);

  const checkMotionPermission = async () => {
    try {
      const hasPermission = await weightService.requestMotionPermission();
      setComparisonState(prev => ({ 
        ...prev, 
        hasMotionPermission: hasPermission, 
        error: null 
      }));
      
      if (!hasPermission) {
        setUseManualMode(true);
      }
    } catch (error) {
      const errorMessage = 'Motion detection not available on this device';
      setComparisonState(prev => ({ 
        ...prev, 
        hasMotionPermission: false, 
        error: errorMessage 
      }));
      setUseManualMode(true);
      onError?.(errorMessage);
    }
  };

  const handleStartDetection = async () => {
    try {
      setComparisonState(prev => ({ ...prev, isDetecting: true, error: null }));
      setStep('detection');
      
      const watermelon = await weightService.startWeightDetection();
      
      setComparisonState(prev => ({ 
        ...prev, 
        isDetecting: false, 
        currentWatermelon: watermelon,
        comparedWatermelons: weightService.getComparedWatermelons()
      }));
      
      const result = weightService.analyzeWeightComparison();
      setAnalysisResult(result);
      setStep('results');
      
      // Convert to weight criteria format for assessment workflow
      const weightCriteria = {
        relativeWeight: result.relativeWeight || 'medium',
        comparisonCount: result.comparisonCount || 1,
        sizeToWeightRatio: result.sizeToWeightRatio || 0.5
      };
      
      onComplete?.(weightCriteria);
    } catch (error) {
      const errorMessage = `Weight detection failed: ${error}`;
      setComparisonState(prev => ({ 
        ...prev, 
        isDetecting: false, 
        error: errorMessage 
      }));
      onError?.(errorMessage);
    }
  };

  const handleManualComparison = (weight: 'light' | 'medium' | 'heavy') => {
    try {
      const watermelon = weightService.addManualWeightComparison(weight);
      
      setComparisonState(prev => ({ 
        ...prev, 
        currentWatermelon: watermelon,
        comparedWatermelons: weightService.getComparedWatermelons()
      }));
      
      const result = weightService.analyzeWeightComparison();
      setAnalysisResult(result);
      setStep('results');
      
      // Convert to weight criteria format for assessment workflow
      const weightCriteria = {
        relativeWeight: result.relativeWeight || 'medium',
        comparisonCount: result.comparisonCount || 1,
        sizeToWeightRatio: result.sizeToWeightRatio || 0.5
      };
      
      onComplete?.(weightCriteria);
    } catch (error) {
      const errorMessage = `Manual comparison failed: ${error}`;
      setComparisonState(prev => ({ ...prev, error: errorMessage }));
      onError?.(errorMessage);
    }
  };

  const handleCompareAnother = () => {
    setStep(useManualMode ? 'manual' : 'instructions');
    setAnalysisResult(null);
    setComparisonState(prev => ({ 
      ...prev, 
      error: null, 
      currentWatermelon: null,
      detectionDuration: 0 
    }));
  };

  const handleStartOver = () => {
    weightService.clearComparisons();
    setStep(useManualMode ? 'manual' : 'instructions');
    setAnalysisResult(null);
    setComparisonState(prev => ({ 
      ...prev, 
      error: null, 
      currentWatermelon: null,
      comparedWatermelons: [],
      detectionDuration: 0 
    }));
  };

  const handleSwitchToManual = () => {
    setUseManualMode(true);
    setStep('manual');
  };

  const handlePermissionRetry = () => {
    checkMotionPermission();
  };

  if (useManualMode && step !== 'results') {
    return (
      <div className="max-w-md mx-auto">
        <ManualWeightComparison
          comparedWatermelons={comparisonState.comparedWatermelons}
          onWeightSelected={handleManualComparison}
          onStartOver={handleStartOver}
        />
        
        {comparisonState.error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">{comparisonState.error}</p>
          </div>
        )}
      </div>
    );
  }

  if (!comparisonState.hasMotionPermission && !useManualMode) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-yellow-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Motion Detection Unavailable</h3>
          <p className="text-gray-600 mb-4">
            Your device doesn't support motion detection or permission was denied.
          </p>
          {comparisonState.error && (
            <p className="text-red-600 text-sm mb-4">{comparisonState.error}</p>
          )}
          <div className="space-y-3">
            <button
              onClick={handlePermissionRetry}
              className="w-full bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={handleSwitchToManual}
              className="w-full bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Use Manual Comparison
            </button>
          </div>
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Manual Mode</h4>
            <p className="text-sm text-gray-600">
              You can still compare watermelon weights by manually rating how heavy each one feels.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      {step === 'instructions' && (
        <WeightInstructions 
          onStart={handleStartDetection}
          onSwitchToManual={handleSwitchToManual}
          comparedCount={comparisonState.comparedWatermelons.length}
          isLoading={comparisonState.isDetecting}
        />
      )}
      
      {step === 'detection' && (
        <WeightDetection
          comparisonState={comparisonState}
          onComplete={() => {}} // Handled in handleStartDetection
          onUpdateDuration={(duration) => 
            setComparisonState(prev => ({ ...prev, detectionDuration: duration }))
          }
        />
      )}
      
      {step === 'results' && analysisResult && (
        <WeightAnalysisResults
          result={analysisResult}
          onCompareAnother={handleCompareAnother}
          onStartOver={handleStartOver}
        />
      )}
      
      {comparisonState.error && step !== 'results' && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">{comparisonState.error}</p>
          <button
            onClick={handleCompareAnother}
            className="mt-2 text-red-600 hover:text-red-800 text-sm font-medium"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
};
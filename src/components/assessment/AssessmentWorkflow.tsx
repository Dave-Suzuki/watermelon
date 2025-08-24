import React, { useState, useCallback } from 'react';
import type { AssessmentCriteria, AssessmentResult, WatermelonAssessment, VisualCriteria, SoundCriteria, WeightCriteria } from '../../types';
import { AssessmentEngine } from '../../services/assessmentEngine';
import { AssessmentStep } from './AssessmentStep';
import { AssessmentResults } from './AssessmentResults';
import { CameraWorkflow } from '../camera/CameraWorkflow';
import { SoundWorkflow } from '../sound/SoundWorkflow';
import { WeightWorkflow } from '../weight/WeightWorkflow';
import { generateId } from '../../utils/validation';

interface AssessmentWorkflowProps {
  onComplete?: (assessment: WatermelonAssessment) => void;
  onCancel?: () => void;
  userPreferences?: any;
}

type AssessmentMode = 'simple' | 'advanced';

export const AssessmentWorkflow: React.FC<AssessmentWorkflowProps> = ({
  onComplete,
  onCancel,
  userPreferences
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [criteria, setCriteria] = useState<Partial<AssessmentCriteria>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [mode, setMode] = useState<AssessmentMode>('simple');
  const [showModeSelection, setShowModeSelection] = useState(true);

  const assessmentEngine = new AssessmentEngine();

  const simpleSteps = [
    {
      id: 'visual',
      title: 'Visual Assessment',
      description: 'Examine the watermelon\'s appearance',
      component: 'simple'
    },
    {
      id: 'sound',
      title: 'Sound Test',
      description: 'Listen to the watermelon\'s sound when tapped',
      component: 'simple'
    },
    {
      id: 'weight',
      title: 'Weight Check',
      description: 'Compare the watermelon\'s weight',
      component: 'simple'
    }
  ];

  const advancedSteps = [
    {
      id: 'visual',
      title: 'Camera Analysis',
      description: 'Use camera for detailed visual analysis',
      component: 'camera'
    },
    {
      id: 'sound',
      title: 'Audio Analysis',
      description: 'Record and analyze watermelon sounds',
      component: 'sound'
    },
    {
      id: 'weight',
      title: 'Motion Detection',
      description: 'Use device sensors for weight comparison',
      component: 'weight'
    }
  ];

  const steps = mode === 'simple' ? simpleSteps : advancedSteps;

  const handleStepComplete = useCallback((stepData: any) => {
    const updatedCriteria = { ...criteria };
    
    switch (steps[currentStep].id) {
      case 'visual':
        updatedCriteria.visual = stepData as VisualCriteria;
        break;
      case 'sound':
        updatedCriteria.sound = stepData as SoundCriteria;
        break;
      case 'weight':
        updatedCriteria.weight = stepData as WeightCriteria;
        break;
    }
    
    setCriteria(updatedCriteria);
    
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // All steps complete, calculate result
      const assessmentResult = assessmentEngine.evaluateWatermelon(updatedCriteria as AssessmentCriteria);
      setResult(assessmentResult);
      setIsComplete(true);
    }
  }, [currentStep, criteria, assessmentEngine, steps]);

  const handlePreviousStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);

  const handleSaveAssessment = useCallback((notes?: string) => {
    if (result && criteria.visual && criteria.sound && criteria.weight) {
      const assessment: WatermelonAssessment = {
        id: generateId(),
        timestamp: new Date(),
        visualScore: assessmentEngine.calculateVisualScore(criteria.visual),
        soundScore: assessmentEngine.calculateSoundScore(criteria.sound),
        weightScore: assessmentEngine.calculateWeightScore(criteria.weight),
        overallScore: result.score,
        recommendation: result.recommendation,
        notes
      };
      
      onComplete?.(assessment);
    }
  }, [result, criteria, onComplete, assessmentEngine]);

  const handleRestartAssessment = useCallback(() => {
    setCurrentStep(0);
    setCriteria({});
    setResult(null);
    setIsComplete(false);
    setShowModeSelection(true);
  }, []);

  const handleModeSelection = useCallback((selectedMode: AssessmentMode) => {
    setMode(selectedMode);
    setShowModeSelection(false);
    setCurrentStep(0);
    setCriteria({});
  }, []);

  // Mode selection screen
  if (showModeSelection) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Choose Assessment Mode</h2>
          <p className="text-gray-600">
            Select how you'd like to assess your watermelon
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            onClick={() => handleModeSelection('simple')}
            className="p-6 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 text-left"
          >
            <div className="text-3xl mb-3">📝</div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Simple Assessment</h3>
            <p className="text-sm text-gray-600 mb-4">
              Quick manual evaluation using traditional methods. Perfect for beginners or when you want a fast assessment.
            </p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>• Visual inspection checklist</li>
              <li>• Manual sound evaluation</li>
              <li>• Weight comparison guide</li>
              <li>• 2-3 minutes</li>
            </ul>
          </button>

          <button
            onClick={() => handleModeSelection('advanced')}
            className="p-6 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all duration-200 text-left"
          >
            <div className="text-3xl mb-3">🤖</div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">AI-Powered Assessment</h3>
            <p className="text-sm text-gray-600 mb-4">
              Advanced analysis using your device's camera, microphone, and sensors for more accurate results.
            </p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>• Camera-based visual analysis</li>
              <li>• Audio frequency analysis</li>
              <li>• Motion sensor weight detection</li>
              <li>• 5-7 minutes</li>
            </ul>
          </button>
        </div>

        {onCancel && (
          <div className="text-center mt-6">
            <button
              onClick={onCancel}
              className="text-gray-500 hover:text-gray-700 text-sm"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    );
  }

  if (isComplete && result) {
    return (
      <AssessmentResults
        result={result}
        onSave={handleSaveAssessment}
        onRestart={handleRestartAssessment}
        onCancel={onCancel}
      />
    );
  }

  const renderStepContent = () => {
    const currentStepData = steps[currentStep];
    
    if (mode === 'advanced') {
      switch (currentStepData.id) {
        case 'visual':
          return (
            <CameraWorkflow
              onComplete={handleStepComplete}
              onCancel={currentStep > 0 ? handlePreviousStep : undefined}
              userPreferences={userPreferences}
            />
          );
        case 'sound':
          return (
            <SoundWorkflow
              onComplete={handleStepComplete}
              onCancel={currentStep > 0 ? handlePreviousStep : undefined}
              userPreferences={userPreferences}
            />
          );
        case 'weight':
          return (
            <WeightWorkflow
              onComplete={handleStepComplete}
              onCancel={currentStep > 0 ? handlePreviousStep : undefined}
              userPreferences={userPreferences}
            />
          );
        default:
          return null;
      }
    } else {
      return (
        <AssessmentStep
          stepId={currentStepData.id}
          onComplete={handleStepComplete}
          onPrevious={currentStep > 0 ? handlePreviousStep : undefined}
          initialData={criteria[currentStepData.id as keyof AssessmentCriteria]}
        />
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {mode === 'simple' ? 'Simple' : 'AI-Powered'} Assessment
            </h2>
            <button
              onClick={() => setShowModeSelection(true)}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Change mode
            </button>
          </div>
          {onCancel && (
            <button
              onClick={onCancel}
              className="text-gray-500 hover:text-gray-700"
              aria-label="Cancel assessment"
            >
              ✕
            </button>
          )}
        </div>
        
        {/* Progress indicator */}
        <div className="flex items-center space-x-2 mb-4">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  index < currentStep
                    ? 'bg-green-500 text-white'
                    : index === currentStep
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {index < currentStep ? '✓' : index + 1}
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-8 h-1 ${
                    index < currentStep ? 'bg-green-500' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-800">
            {steps[currentStep].title}
          </h3>
          <p className="text-gray-600 text-sm">
            {steps[currentStep].description}
          </p>
        </div>
      </div>

      {renderStepContent()}
    </div>
  );
};
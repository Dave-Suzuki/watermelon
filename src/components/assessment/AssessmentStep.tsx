import React, { useState, useEffect } from 'react';
import { VisualCriteria, SoundCriteria, WeightCriteria } from '../../types';

interface AssessmentStepProps {
  stepId: string;
  onComplete: (data: any) => void;
  onPrevious?: () => void;
  initialData?: any;
}

export const AssessmentStep: React.FC<AssessmentStepProps> = ({
  stepId,
  onComplete,
  onPrevious,
  initialData
}) => {
  const [stepData, setStepData] = useState<any>(initialData || {});

  useEffect(() => {
    if (initialData) {
      setStepData(initialData);
    } else if (stepId === 'sound') {
      // Set default values for sound step
      setStepData({
        resonanceQuality: 5
      });
    } else if (stepId === 'weight') {
      // Set default values for weight step
      setStepData({
        comparisonCount: 1,
        sizeToWeightRatio: 0.5
      });
    }
  }, [initialData, stepId]);

  const handleFieldChange = (field: string, value: any) => {
    setStepData((prev: any) => ({
      ...prev,
      [field]: value
    }));
  };

  const isStepComplete = () => {
    switch (stepId) {
      case 'visual':
        return stepData.fieldSpotColor && stepData.stemCondition && 
               stepData.surfacePattern && stepData.shape && stepData.skinFirmness;
      case 'sound':
        return stepData.tapSoundType && (stepData.resonanceQuality !== undefined);
      case 'weight':
        return stepData.relativeWeight && stepData.comparisonCount !== undefined && 
               stepData.sizeToWeightRatio !== undefined;
      default:
        return false;
    }
  };

  const renderVisualStep = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Field Spot Color
        </label>
        <div className="grid grid-cols-3 gap-2">
          {['yellow', 'cream', 'white'].map((color) => (
            <button
              key={color}
              onClick={() => handleFieldChange('fieldSpotColor', color)}
              className={`p-3 rounded-lg border text-sm font-medium capitalize ${
                stepData.fieldSpotColor === color
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300'
              }`}
            >
              {color}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Stem Condition
        </label>
        <div className="grid grid-cols-3 gap-2">
          {['dry', 'green', 'missing'].map((condition) => (
            <button
              key={condition}
              onClick={() => handleFieldChange('stemCondition', condition)}
              className={`p-3 rounded-lg border text-sm font-medium capitalize ${
                stepData.stemCondition === condition
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300'
              }`}
            >
              {condition}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Surface Pattern
        </label>
        <div className="grid grid-cols-2 gap-2">
          {['uniform', 'irregular'].map((pattern) => (
            <button
              key={pattern}
              onClick={() => handleFieldChange('surfacePattern', pattern)}
              className={`p-3 rounded-lg border text-sm font-medium capitalize ${
                stepData.surfacePattern === pattern
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300'
              }`}
            >
              {pattern}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Shape
        </label>
        <div className="grid grid-cols-2 gap-2">
          {['symmetrical', 'irregular'].map((shape) => (
            <button
              key={shape}
              onClick={() => handleFieldChange('shape', shape)}
              className={`p-3 rounded-lg border text-sm font-medium capitalize ${
                stepData.shape === shape
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300'
              }`}
            >
              {shape}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Skin Firmness
        </label>
        <div className="grid grid-cols-2 gap-2">
          {['firm', 'soft'].map((firmness) => (
            <button
              key={firmness}
              onClick={() => handleFieldChange('skinFirmness', firmness)}
              className={`p-3 rounded-lg border text-sm font-medium capitalize ${
                stepData.skinFirmness === firmness
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300'
              }`}
            >
              {firmness}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSoundStep = () => {
    // Set default frequency pattern based on sound type
    const updateSoundData = (field: string, value: any) => {
      const updatedData = { ...stepData, [field]: value };
      
      // Auto-generate frequency pattern based on sound type
      if (field === 'tapSoundType') {
        switch (value) {
          case 'deep':
            updatedData.frequencyPattern = [80, 120, 160, 200]; // Lower frequencies
            break;
          case 'hollow':
            updatedData.frequencyPattern = [150, 250, 350, 450]; // Mid frequencies
            break;
          case 'flat':
            updatedData.frequencyPattern = [300, 500, 700, 900]; // Higher frequencies
            break;
          default:
            updatedData.frequencyPattern = [200, 300, 400, 500]; // Default
        }
      }
      
      setStepData(updatedData);
    };

    return (
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tap Sound Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {['deep', 'hollow', 'flat'].map((sound) => (
              <button
                key={sound}
                onClick={() => updateSoundData('tapSoundType', sound)}
                className={`p-3 rounded-lg border text-sm font-medium capitalize ${
                  stepData.tapSoundType === sound
                    ? 'bg-blue-500 text-white border-blue-500'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300'
                }`}
              >
                {sound}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Resonance Quality (1-10)
          </label>
          <input
            type="range"
            min="1"
            max="10"
            value={stepData.resonanceQuality || 5}
            onChange={(e) => updateSoundData('resonanceQuality', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Poor (1)</span>
            <span className="font-medium">{stepData.resonanceQuality || 5}</span>
            <span>Excellent (10)</span>
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Tip:</strong> Tap the watermelon with your knuckles. A ripe watermelon should produce a deep, hollow sound.
          </p>
        </div>
      </div>
    );
  };

  const renderWeightStep = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Relative Weight
        </label>
        <div className="grid grid-cols-3 gap-2">
          {['heavy', 'medium', 'light'].map((weight) => (
            <button
              key={weight}
              onClick={() => handleFieldChange('relativeWeight', weight)}
              className={`p-3 rounded-lg border text-sm font-medium capitalize ${
                stepData.relativeWeight === weight
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-300'
              }`}
            >
              {weight}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Number of Watermelons Compared
        </label>
        <input
          type="number"
          min="1"
          max="10"
          value={stepData.comparisonCount || 1}
          onChange={(e) => handleFieldChange('comparisonCount', parseInt(e.target.value))}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Size to Weight Ratio (1-10)
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={stepData.sizeToWeightRatio || 0.5}
          onChange={(e) => handleFieldChange('sizeToWeightRatio', parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Light for size</span>
          <span className="font-medium">{(stepData.sizeToWeightRatio || 0.5).toFixed(1)}</span>
          <span>Heavy for size</span>
        </div>
      </div>

      <div className="bg-green-50 p-4 rounded-lg">
        <p className="text-sm text-green-800">
          <strong>Tip:</strong> A ripe watermelon should feel heavy for its size, indicating high water content.
        </p>
      </div>
    </div>
  );

  const renderStepContent = () => {
    switch (stepId) {
      case 'visual':
        return renderVisualStep();
      case 'sound':
        return renderSoundStep();
      case 'weight':
        return renderWeightStep();
      default:
        return <div>Unknown step</div>;
    }
  };

  return (
    <div>
      {renderStepContent()}
      
      <div className="flex justify-between mt-6">
        {onPrevious && (
          <button
            onClick={onPrevious}
            className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Previous
          </button>
        )}
        
        <button
          onClick={() => onComplete(stepData)}
          disabled={!isStepComplete()}
          className={`px-6 py-2 rounded-lg font-medium transition-colors ${
            isStepComplete()
              ? 'bg-blue-500 text-white hover:bg-blue-600'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          } ${!onPrevious ? 'ml-auto' : ''}`}
        >
          {stepId === 'weight' ? 'Complete Assessment' : 'Next'}
        </button>
      </div>
    </div>
  );
};
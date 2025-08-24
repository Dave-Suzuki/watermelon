// Visual analysis results display with detected features and explanations

import React from 'react';
import { VisualAnalysisResult } from '../../types/camera';

interface VisualAnalysisResultsProps {
  imageData: string;
  analysis: VisualAnalysisResult;
  onRetake: () => void;
  onAccept: (analysis: VisualAnalysisResult) => void;
}

export const VisualAnalysisResults: React.FC<VisualAnalysisResultsProps> = ({
  imageData,
  analysis,
  onRetake,
  onAccept
}) => {
  const getFieldSpotColorInfo = (color: string) => {
    switch (color) {
      case 'yellow':
        return {
          label: 'Yellow Field Spot',
          description: 'Excellent! A yellow field spot indicates the watermelon ripened fully on the vine.',
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200'
        };
      case 'cream':
        return {
          label: 'Cream Field Spot',
          description: 'Good! A cream-colored field spot suggests the watermelon is ripe.',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200'
        };
      case 'white':
        return {
          label: 'White Field Spot',
          description: 'Caution: A white field spot may indicate the watermelon was picked too early.',
          color: 'text-orange-600',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200'
        };
      default:
        return {
          label: 'Field Spot Not Clear',
          description: 'The field spot color could not be determined clearly from this image.',
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200'
        };
    }
  };

  const getStemConditionInfo = (condition: string) => {
    switch (condition) {
      case 'dry':
        return {
          label: 'Dry Stem',
          description: 'Great! A dry, brown stem indicates the watermelon was picked at the right time.',
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200'
        };
      case 'green':
        return {
          label: 'Green Stem',
          description: 'The stem appears green, which may indicate early picking.',
          color: 'text-orange-600',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200'
        };
      case 'missing':
        return {
          label: 'No Stem Visible',
          description: 'The stem area is not visible in this image.',
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200'
        };
      default:
        return {
          label: 'Stem Condition Unclear',
          description: 'The stem condition could not be determined from this image.',
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200'
        };
    }
  };

  const getSurfaceQualityInfo = (quality: string) => {
    switch (quality) {
      case 'good':
        return {
          label: 'Good Surface Quality',
          description: 'The watermelon surface appears uniform and healthy.',
          color: 'text-green-600'
        };
      case 'poor':
        return {
          label: 'Surface Quality Concerns',
          description: 'The surface shows some irregularities that may affect quality.',
          color: 'text-orange-600'
        };
      default:
        return {
          label: 'Surface Quality Unknown',
          description: 'Surface quality could not be assessed from this image.',
          color: 'text-gray-600'
        };
    }
  };

  const getOverallScore = () => {
    let score = 0;
    let maxScore = 0;

    // Field spot scoring
    if (analysis.fieldSpotDetected) {
      maxScore += 40;
      if (analysis.fieldSpotColor === 'yellow') score += 40;
      else if (analysis.fieldSpotColor === 'cream') score += 30;
      else if (analysis.fieldSpotColor === 'white') score += 15;
    }

    // Stem scoring
    if (analysis.stemAreaDetected) {
      maxScore += 30;
      if (analysis.stemCondition === 'dry') score += 30;
      else if (analysis.stemCondition === 'green') score += 10;
    }

    // Surface quality scoring
    maxScore += 30;
    if (analysis.surfaceQuality === 'good') score += 30;
    else if (analysis.surfaceQuality === 'poor') score += 10;
    else score += 20; // neutral for unknown

    return maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  };

  const fieldSpotInfo = getFieldSpotColorInfo(analysis.fieldSpotColor);
  const stemInfo = getStemConditionInfo(analysis.stemCondition);
  const surfaceInfo = getSurfaceQualityInfo(analysis.surfaceQuality);
  const overallScore = getOverallScore();

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="bg-green-600 text-white p-4">
        <h2 className="text-xl font-bold">Visual Analysis Results</h2>
        <p className="text-green-100">Analysis confidence: {Math.round(analysis.analysisConfidence * 100)}%</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Captured image */}
        <div className="text-center">
          <img
            src={imageData}
            alt="Captured watermelon"
            className="max-w-full h-48 object-contain mx-auto rounded-lg shadow-md"
          />
        </div>

        {/* Overall score */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-2">
            <span className="text-2xl font-bold text-green-600">{overallScore}</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Visual Assessment Score</h3>
          <p className="text-gray-600">Based on detected visual indicators</p>
        </div>

        {/* Field spot analysis */}
        <div className={`p-4 rounded-lg border ${fieldSpotInfo.bgColor} ${fieldSpotInfo.borderColor}`}>
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className={`w-3 h-3 rounded-full ${analysis.fieldSpotDetected ? 'bg-green-500' : 'bg-gray-400'} mt-1`}></div>
            </div>
            <div className="flex-1">
              <h4 className={`font-medium ${fieldSpotInfo.color}`}>{fieldSpotInfo.label}</h4>
              <p className="text-sm text-gray-700 mt-1">{fieldSpotInfo.description}</p>
              {analysis.fieldSpotDetected && (
                <p className="text-xs text-gray-500 mt-2">
                  Confidence: {Math.round(analysis.fieldSpotConfidence * 100)}%
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Stem analysis */}
        <div className={`p-4 rounded-lg border ${stemInfo.bgColor} ${stemInfo.borderColor}`}>
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className={`w-3 h-3 rounded-full ${analysis.stemAreaDetected ? 'bg-green-500' : 'bg-gray-400'} mt-1`}></div>
            </div>
            <div className="flex-1">
              <h4 className={`font-medium ${stemInfo.color}`}>{stemInfo.label}</h4>
              <p className="text-sm text-gray-700 mt-1">{stemInfo.description}</p>
            </div>
          </div>
        </div>

        {/* Surface quality */}
        <div className="p-4 rounded-lg border bg-gray-50 border-gray-200">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className="w-3 h-3 rounded-full bg-blue-500 mt-1"></div>
            </div>
            <div className="flex-1">
              <h4 className={`font-medium ${surfaceInfo.color}`}>{surfaceInfo.label}</h4>
              <p className="text-sm text-gray-700 mt-1">{surfaceInfo.description}</p>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {analysis.recommendations.length > 0 && (
          <div className="p-4 rounded-lg border bg-blue-50 border-blue-200">
            <h4 className="font-medium text-blue-800 mb-2">Recommendations</h4>
            <ul className="space-y-1">
              {analysis.recommendations.map((recommendation, index) => (
                <li key={index} className="text-sm text-blue-700 flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  {recommendation}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="p-4 border-t bg-gray-50">
        <div className="flex space-x-3">
          <button
            onClick={onRetake}
            className="flex-1 bg-gray-600 text-white py-3 px-4 rounded-md hover:bg-gray-700 transition-colors font-medium"
          >
            Retake Photo
          </button>
          <button
            onClick={() => onAccept(analysis)}
            className="flex-1 bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 transition-colors font-medium"
          >
            Accept Results
          </button>
        </div>
      </div>
    </div>
  );
};
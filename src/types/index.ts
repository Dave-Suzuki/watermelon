// Core data types for the Watermelon Picker app

export interface WatermelonAssessment {
  id: string;
  timestamp: Date;
  visualScore: number;
  soundScore: number;
  weightScore: number;
  overallScore: number;
  recommendation: 'buy' | 'skip' | 'uncertain';
  actualTasteRating?: number;
  notes?: string;
}

export interface VisualCriteria {
  fieldSpotColor: 'yellow' | 'white' | 'cream';
  stemCondition: 'dry' | 'green' | 'missing';
  surfacePattern: 'uniform' | 'irregular';
  shape: 'symmetrical' | 'irregular';
  skinFirmness: 'firm' | 'soft';
}

export interface SoundCriteria {
  tapSoundType: 'deep' | 'hollow' | 'flat';
  resonanceQuality: number; // 1-10 scale
  frequencyPattern: number[]; // Audio frequency analysis
}

export interface WeightCriteria {
  relativeWeight: 'heavy' | 'medium' | 'light';
  comparisonCount: number;
  sizeToWeightRatio: number;
}

export interface AssessmentCriteria {
  visual: VisualCriteria;
  sound: SoundCriteria;
  weight: WeightCriteria;
}

export interface AssessmentResult {
  score: number;
  recommendation: 'buy' | 'skip' | 'uncertain';
  explanation: string;
}

export interface UserPreferences {
  enableSoundFeedback: boolean;
  preferredUnits: 'metric' | 'imperial';
  cameraQuality: 'high' | 'medium' | 'low';
  autoSaveAssessments: boolean;
  theme?: {
    colorScheme: 'light' | 'dark' | 'auto';
    accentColor: 'green' | 'blue' | 'purple' | 'orange';
    fontSize: 'small' | 'medium' | 'large';
    reducedMotion: boolean;
    highContrast: boolean;
  };
}

export interface GuideSection {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  audioUrl?: string;
}

export interface EducationalContent {
  sections: GuideSection[];
  tips: string[];
  commonMistakes: string[];
}

// Re-export camera, sound, and weight types
export * from './camera';
export * from './sound';
export * from './weight';
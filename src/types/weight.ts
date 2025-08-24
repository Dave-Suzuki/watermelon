// Weight analysis types for watermelon assessment

export interface WeightAnalysisResult {
  relativeWeight: 'heavy' | 'medium' | 'light';
  comparisonCount: number;
  sizeToWeightRatio: number;
  score: number; // 0-100 assessment score
  confidence: number; // 0-1 confidence level
  recommendation: string;
  rankings: WatermelonWeightRanking[];
}

export interface WatermelonWeightRanking {
  id: string;
  timestamp: Date;
  relativeWeight: number; // Normalized weight value
  estimatedSize: 'small' | 'medium' | 'large';
  rank: number; // 1 = heaviest
}

export interface WeightComparisonState {
  isDetecting: boolean;
  hasMotionPermission: boolean;
  error: string | null;
  currentWatermelon: WatermelonWeightRanking | null;
  comparedWatermelons: WatermelonWeightRanking[];
  detectionDuration: number;
}

export interface MotionData {
  acceleration: {
    x: number;
    y: number;
    z: number;
  };
  timestamp: number;
  magnitude: number;
}

export interface WeightDetectionConfig {
  detectionDuration: number; // in milliseconds
  motionThreshold: number; // minimum motion to register as lifting
  stabilityThreshold: number; // motion below this is considered stable
  samplingRate: number; // how often to sample motion data
}
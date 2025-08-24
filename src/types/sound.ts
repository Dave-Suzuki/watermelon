// Sound analysis types for watermelon assessment

export interface SoundAnalysisResult {
  tapSoundType: 'deep' | 'hollow' | 'flat';
  resonanceQuality: number; // 1-10 scale
  frequencyPattern: number[];
  dominantFrequency: number;
  score: number; // 0-100 assessment score
  confidence: number; // 0-1 confidence level
  recommendation: string;
}

export interface AudioRecordingState {
  isRecording: boolean;
  isAnalyzing: boolean;
  hasPermission: boolean;
  error: string | null;
  recordingDuration: number;
}

export interface SoundPattern {
  name: string;
  frequencyRange: [number, number];
  resonanceThreshold: number;
  description: string;
}

export interface AudioProcessingConfig {
  sampleRate: number;
  bufferSize: number;
  recordingDuration: number; // in milliseconds
  analysisWindowSize: number;
  noiseThreshold: number;
}
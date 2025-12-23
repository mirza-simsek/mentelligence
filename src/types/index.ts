export interface AIReport {
  description: string;
  analysis: string;
  timestamp: Date;
}

export interface UploadedFile {
  file: File;
  preview: string | null; // null ise PDF
  id: string; // unique ID
}

export interface ImageUploadState {
  files: UploadedFile[];
  isAnalyzing: boolean;
  report: AIReport | null;
  error: string | null;
}

export type LearningStyle = 'visual' | 'auditory' | 'kinesthetic';

export interface LearningStyleTestResult {
  style: LearningStyle;
  visualScore: number;
  auditoryScore: number;
  kinestheticScore: number;
  timestamp: number;
}

export interface LearningStyleQuestion {
  id: number;
  question: string;
  options: {
    text: string;
    style: LearningStyle;
  }[];
}

export interface SavedAIReport {
  description: string;
  analysis: string;
  timestamp: number; // Date yerine number (milliseconds)
}


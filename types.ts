
export enum QuestionMode {
  ORDERED = 'ORDERED',
  RANDOM = 'RANDOM',
  REPHRASE = 'REPHRASE'
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // Index of the correct option (0-3)
  explanation: string;
  pageNumber?: number;
}

export interface GenerationResult {
  questions: Question[];
  fileName: string;
  totalPages: number;
  mode: QuestionMode;
}

export interface ProcessingState {
  isProcessing: boolean;
  step: 'idle' | 'extracting' | 'generating' | 'completed' | 'error';
  progress: number;
  error?: string;
}

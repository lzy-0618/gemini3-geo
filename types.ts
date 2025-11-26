export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  image?: string; // Base64 string
}

export interface SolutionState {
  isLoading: boolean;
  error: string | null;
  result: string | null;
}

export type TabOption = 'custom' | 'random';

export enum ModelType {
  GEMINI_3_PRO = 'gemini-3-pro-preview',
}

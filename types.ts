export enum ThreatLevel {
  SAFE = 'SAFE',
  WARNING = 'WARNING',
  DANGER = 'DANGER'
}

export enum ClassificationType {
  MINE = 'MINE',
  ROCK = 'ROCK',
  UNKNOWN = 'UNKNOWN'
}

export interface AnalysisResult {
  classification: ClassificationType;
  confidence: number;
  reasoning: string;
  materialAssessment: string;
  tacticalAction: string;
  timestamp: string;
}

export interface ScanHistoryItem extends AnalysisResult {
  id: string;
  thumbnailBase64: string;
}

export interface SonarState {
  isScanning: boolean;
  currentImage: string | null;
  result: AnalysisResult | null;
  history: ScanHistoryItem[];
  error: string | null;
}
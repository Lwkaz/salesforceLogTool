export interface DebugLogSummary {
  id: string;
  application: string;
  durationMilliseconds: number;
  logLength: number;
  location: string;
  request: string;
  status: string;
  systemModstamp: string;
}

export interface LogAnalysis {
  totalFindings: number;
  issueCounts: Record<string, number>;
  summary: string;
  importantLines: string[];
}

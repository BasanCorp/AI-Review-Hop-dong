
export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export enum RiskType {
  LEGAL = 'RỦI RO PHÁP LÝ',
  COMMERCIAL = 'RỦI RO THƯƠNG MẠI',
}

export enum PriorityLevel {
  HIGH = 'CAO',
  MEDIUM = 'TRUNG BÌNH',
  LOW = 'THẤP',
}

export interface Risk {
  originalClause: string;
  riskType: RiskType;
  explanation: string;
  suggestion: string;
  priority: PriorityLevel;
  referenceLink?: string;
}

export interface RiskReportData {
  overallRiskScore: number;
  riskColor: 'Green' | 'Yellow' | 'Red';
  summary: string[];
  risks: Risk[];
}
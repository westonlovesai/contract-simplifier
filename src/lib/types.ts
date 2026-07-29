export type RiskLevel = "standard" | "unusual" | "risky";

export interface KeyTerm {
  label: string;
  value: string;
}

export interface ClauseAnalysis {
  title: string;
  originalExcerpt: string;
  plainEnglish: string;
  riskLevel: RiskLevel;
  riskReason: string;
}

export interface ContractAnalysis {
  contractType: string;
  parties: string[];
  overallRisk: RiskLevel;
  summary: string;
  keyTerms: KeyTerm[];
  clauses: ClauseAnalysis[];
}

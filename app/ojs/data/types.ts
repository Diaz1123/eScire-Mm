// ============================================================
// OJS Journal Director Dashboard - TypeScript Interfaces
// ============================================================

// ------ Journal core ------

export interface Journal {
  id: string;
  name: string;
  issn: string;
  eissn?: string;
  country: string;
  institution: string;
  openAccess: boolean;
  inDoaj: boolean;
  worksCount: number;
  hIndex: number;
  citedness2yr: number;
  launchedYear: number;
  discipline: string;
  language: string[];
  openAlexId: string;
}

// ------ Editorial health ------

export interface MonthlySubmission {
  month: string; // "YYYY-MM"
  label: string; // "Ene 2023"
  received: number;
  accepted: number;
  rejected: number;
  withdrawn: number;
}

export interface ActiveSubmission {
  id: string;
  title: string;
  author: string;
  stage: 'submitted' | 'under-review' | 'revision' | 'accepted' | 'production';
  daysInStage: number;
  submittedAt: string;
  assignedEditor?: string;
}

export type StageKey = 'submitted' | 'under-review' | 'revision' | 'accepted' | 'production';

export interface EditorialMetrics {
  acceptanceRate: number;
  deskRejectionRate: number;
  daysToDeskDecisionMedian: number;
  daysToFinalDecisionMedian: number;
  daysToPublicationMedian: number;
  reviewerCoverageRate: number;
  activeSubmissions: Record<StageKey, number>;
  monthlyData: MonthlySubmission[];
}

// ------ Usage & Impact ------

export interface MonthlyUsage {
  month: string;
  label: string;
  totalItemRequests: number;
  uniqueItemInvestigations: number;
}

export interface TopArticle {
  rank: number;
  title: string;
  authors: string;
  year: number;
  doi: string;
  totalRequests: number;
  uniqueInvestigations: number;
}

export interface GeographicShare {
  country: string;
  flag: string;
  percent: number;
  requests: number;
}

export interface UsageMetrics {
  totalRequestsLast12m: number;
  totalInvestigationsLast12m: number;
  avgMonthlyRequests: number;
  peakMonth: string;
  peakRequests: number;
  monthlyData: MonthlyUsage[];
  topArticles: TopArticle[];
  geographic: GeographicShare[];
}

// ------ Metadata ------

export interface MissingDoiArticle {
  title: string;
  year: number;
  volume: string;
  issue: string;
}

export interface MetadataMetrics {
  doiCoverage: number;
  doiCoveragePost2018: number;
  doiCoveragePre2018: number;
  orcidAdoption: number;
  rorCoverage: number;
  abstractCompleteness: number;
  keywordsCompleteness: number;
  licenseCC: number;
  openAlexIndexation: number;
  languageDistribution: { language: string; percent: number }[];
  missingDoi: MissingDoiArticle[];
}

// ------ Audit (dPyx format) ------

export type FindingSeverity = 'critical' | 'important' | 'opportunity';
export type FindingStatus = 'open' | 'in-progress' | 'resolved';

export interface AuditFinding {
  id: string;
  module: string;
  moduleCode: string;
  severity: FindingSeverity;
  status: FindingStatus;
  title: string;
  description: string;
  impact: string;
  recommendation: string;
  effort: 'low' | 'medium' | 'high';
}

export interface AuditModule {
  code: string;
  name: string;
  score: number;
  maxScore: number;
  findings: number;
}

export interface AuditData {
  globalScore: number;
  globalMaxScore: number;
  auditDate: string;
  auditor: string;
  modules: AuditModule[];
  findings: AuditFinding[];
}

// ------ Benchmark ------

export interface BenchmarkJournal {
  id: string;
  name: string;
  shortName: string;
  country: string;
  issn: string;
  hIndex: number;
  citedness2yr: number;
  worksCount: number;
  inDoaj: boolean;
  isBase?: boolean;
}

export interface AnnualProductionPoint {
  year: number;
  base: number;
  cohortMedian: number;
  cohortQ1: number;
  cohortQ3: number;
}

export interface AnnualCitationPoint {
  year: number;
  base: number;
  cohortMedian: number;
}

export interface Percentile {
  metric: string;
  label: string;
  value: number;
  cohortMedian: number;
  percentile: number;
}

export interface BenchmarkData {
  cohort: BenchmarkJournal[];
  productionTrend: AnnualProductionPoint[];
  citationTrend: AnnualCitationPoint[];
  percentiles: Percentile[];
}

// ------ Recommendations ------

export type RecommendationPriority = 'immediate' | 'short' | 'medium' | 'structural';
export type RecommendationCategory =
  | 'metadata'
  | 'seo'
  | 'editorial'
  | 'indexing'
  | 'visibility'
  | 'infrastructure';

export interface Recommendation {
  id: string;
  priority: RecommendationPriority;
  category: RecommendationCategory;
  title: string;
  rationale: string;
  actions: string[];
  expectedImpact: string;
  effort: 'low' | 'medium' | 'high';
  timeframe: string;
  relatedFindings?: string[];
}

// ------ Upload inputs ------

export interface UploadInputs {
  ojsBackupFile?: string;
  auditHtmlFile?: string;
  issn: string;
  journalName?: string;
}

// ------ Executive dashboard ------

export interface ExecutiveKPI {
  label: string;
  value: string | number;
  delta?: string;
  trend?: 'up' | 'down' | 'neutral';
  unit?: string;
}

export type RadarDimension = {
  subject: string;
  value: number;
  fullMark: number;
};

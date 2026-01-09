// Core data types for YuiQuery Benchmark Extension

// ============================================================
// SESSION
// ============================================================

export interface BenchmarkSession {
  id: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  status: SessionStatus;

  participant: Participant;
  consent: Consent;
  dataset: Dataset;
  comparison: Comparison;

  preSurvey?: PreSurvey;
  tasks: Task[];
  overallFeedback?: OverallFeedback;

  templateUsed: string;
  yuiqueryVersion?: string;
}

export type SessionStatus = 'draft' | 'in_progress' | 'paused' | 'completed' | 'exported';

export interface Participant {
  name: string;
  institution: string;
  specialty: string;
  date: string;
  sessionStartTime: string;
  sessionEndTime?: string;
}

export interface Consent {
  publishResults: 'realName' | 'anonymized' | 'doNotPublish' | null;
  useComments: 'realName' | 'anonymized' | 'doNotUse' | null;
  comments?: string;
}

export interface Dataset {
  type: DatasetType | null;
  typeOther?: string;
  description: string;
  rows?: number;
  columns?: number;
  url?: string;
}

export type DatasetType = 'pastData' | 'mendeley' | 'synthea' | 'other';

export interface Comparison {
  target: ComparisonTarget | null;
  paperTitleUrl?: string;
  traditionalTool: TraditionalTool | null;
  traditionalToolOther?: string;
}

export type ComparisonTarget = 'myPastPaper' | 'mendeleyPaper' | 'otherPaper' | 'newResults';
export type TraditionalTool = 'R' | 'SAS' | 'Stata' | 'SPSS' | 'Python' | 'Excel' | 'other';

// ============================================================
// PRE-SURVEY
// ============================================================

export interface PreSurvey {
  analysisFrequency: AnalysisFrequency | null;
  typicalDatasetSize: DatasetSize | null;
  primaryDataTypes: PrimaryDataType[];
  timeConsumingParts: WorkflowPart[];
  biggestChallenge: string;
  idealFeatures: string;
  expectedFeatures: ExpectedFeature[];
  methodUsage: MethodUsageRating[];
}

export type AnalysisFrequency = 'daily' | 'severalPerWeek' | 'oncePerWeek' | 'oncePerMonth' | 'lessFrequently';
export type DatasetSize = '<100' | '100-1000' | '1000-10000' | '10000-100000' | '>100000';
export type PrimaryDataType = 'ehr' | 'clinicalTrials' | 'surveys' | 'publicDb' | 'registry' | 'genomic' | 'other';
export type WorkflowPart = 'cleansing' | 'integration' | 'coding' | 'runningTests' | 'interpretation' | 'visualization' | 'formatting' | 'sharing';
export type ExpectedFeature = 'fastAnalysis' | 'noCode' | 'dataSecurity' | 'statisticalAccuracy' | 'visualization' | 'autoTables' | 'reproducibility' | 'collaboration' | 'historyManagement';

export interface MethodUsageRating {
  method: string;
  category: string;
  usageFrequency: Rating | null;
  importance: Rating | null;
}

// ============================================================
// TASK
// ============================================================

export interface Task {
  id: string;
  templateId: string;
  order: number;

  name: string;
  description: string;
  customName?: string;
  customDescription?: string;
  targetTimeMinutes: number;
  isPaused?: boolean;

  traditionalTool: {
    toolUsed: string;
    referenceResults: string;
  };

  trials: Trial[];
  metrics: TaskMetrics;

  accuracy: {
    overall: 'pass' | 'fail' | null;
    discrepancyDetails?: string;
  };

  ratings: {
    promptDifficulty: Rating | null;
    easeOfUse: Rating | null;
  };

  feedback: {
    positiveAspects: string;
    areasNeedingImprovement: string;
  };

  status: TaskStatus;
}

export type TaskStatus = 'not_started' | 'in_progress' | 'completed';
export type Rating = 1 | 2 | 3 | 4 | 5;

export interface TaskMetrics {
  totalPrompts: number;
  totalTimeSeconds: number;
  traditionalTimeMinutes: number;
  timeSavedMinutes: number;
  percentReduction: number;
}

// ============================================================
// TRIAL
// ============================================================

export interface Trial {
  id: string;
  number: number;

  startTime: string;
  endTime?: string;
  durationSeconds?: number;

  promptEntered: string;
  yuiqueryOutput: string;
  outputScreenshots?: Screenshot[];

  result: TrialResult | null;
  isCompleted: boolean;

  // Trial notes
  intentDescription: string;  // What did you intend to analyze/get help for?
  reliabilityNotes: string;   // How reliable was the response? If not good, how/why?

  captureMethod: 'auto' | 'manual';
}

export type TrialResult = 'success' | 'failure' | 'partial';

export interface Screenshot {
  id: string;
  dataUrl: string;
  caption?: string;
  timestamp: string;
}

// ============================================================
// OVERALL FEEDBACK
// ============================================================

export interface OverallFeedback {
  overallSatisfaction: Rating | null;
  wouldRecommend: Rating | null;
  comparedToTraditional: ComparisonRating | null;
  mostValuableFeature: string;
  biggestLimitation: string;
  suggestedImprovements: string;
  additionalComments: string;
  wouldUseAgain: 'yes' | 'no' | 'maybe' | null;
  useCases: string;
}

export type ComparisonRating = 'muchBetter' | 'better' | 'same' | 'worse' | 'muchWorse';

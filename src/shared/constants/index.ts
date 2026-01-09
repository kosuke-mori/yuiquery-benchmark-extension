// Constants for YuiQuery Benchmark Extension

export const APP_VERSION = '1.0.0';
export const SCHEMA_VERSION = '1.0';

// Session status labels
export const SESSION_STATUS_LABELS = {
  draft: 'Draft',
  in_progress: 'In Progress',
  paused: 'Paused',
  completed: 'Completed',
  exported: 'Exported',
} as const;

// Task status labels
export const TASK_STATUS_LABELS = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  completed: 'Completed',
} as const;

// Trial result labels
export const TRIAL_RESULT_LABELS = {
  success: 'Pass',
  failure: 'Fail',
  partial: 'Partial',
} as const;

// Dataset type options
export const DATASET_TYPE_OPTIONS = [
  { value: 'pastData', label: 'Past Data' },
  { value: 'mendeley', label: 'Mendeley' },
  { value: 'synthea', label: 'Synthea' },
  { value: 'other', label: 'Other' },
] as const;

// Comparison target options
export const COMPARISON_TARGET_OPTIONS = [
  { value: 'myPastPaper', label: 'My Past Paper' },
  { value: 'mendeleyPaper', label: 'Mendeley Paper' },
  { value: 'otherPaper', label: 'Other Paper' },
  { value: 'newResults', label: 'Newly Executed Results' },
] as const;

// Traditional tool options
export const TRADITIONAL_TOOL_OPTIONS = [
  { value: 'R', label: 'R' },
  { value: 'SAS', label: 'SAS' },
  { value: 'Stata', label: 'Stata' },
  { value: 'SPSS', label: 'SPSS' },
  { value: 'Python', label: 'Python' },
  { value: 'Excel', label: 'Excel' },
  { value: 'other', label: 'Other' },
] as const;

// Rating options (1-5)
export const RATING_OPTIONS = [1, 2, 3, 4, 5] as const;

// Consent options
export const CONSENT_OPTIONS = [
  { value: 'realName', label: 'OK with real name' },
  { value: 'anonymized', label: 'OK if anonymized' },
  { value: 'doNotPublish', label: 'Do not publish' },
] as const;

export const CONSENT_COMMENTS_OPTIONS = [
  { value: 'realName', label: 'OK with real name' },
  { value: 'anonymized', label: 'OK if anonymized' },
  { value: 'doNotUse', label: 'Do not use' },
] as const;

# YuiQuery Benchmark Extension - Product Requirements Document

## Document Info

| Field | Value |
|-------|-------|
| Version | 1.0 |
| Created | 2025-01-07 |
| Status | Draft |
| Author | Claude Code |

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Current Workflow Analysis](#3-current-workflow-analysis)
4. [Solution Overview](#4-solution-overview)
5. [Architecture](#5-architecture)
6. [Data Models](#6-data-models)
7. [Feature Requirements](#7-feature-requirements)
8. [User Interface Design](#8-user-interface-design)
9. [Technical Specifications](#9-technical-specifications)
10. [Project Structure](#10-project-structure)
11. [Development Phases](#11-development-phases)
12. [Success Metrics](#12-success-metrics)
13. [Risks and Mitigations](#13-risks-and-mitigations)
14. [Appendix](#14-appendix)

---

## 1. Executive Summary

### Purpose

Build a Chrome extension that replaces the manual Excel-based benchmarking workflow for evaluating YuiQuery. The extension will run alongside YuiQuery in the browser, providing integrated note-taking, automatic capture of prompts/responses, and structured evaluation forms.

### Goals

- Eliminate manual copy-pasting between YuiQuery and Excel
- Automate timestamp and duration tracking
- Provide structured evaluation workflow matching existing Excel template
- Export results in Excel format for compatibility with existing analysis pipelines

### Target Users

Clinical Advisory Board (CAB) members and researchers conducting benchmarking studies on YuiQuery, comparing it against traditional statistical tools (R, SAS, Stata, SPSS, Python).

---

## 2. Problem Statement

### Current State

Researchers use an Excel workbook (`102725_YuiQuery_CAB_Benchmarking_Format_EN_Caiden.xlsx`) to conduct benchmarking studies. The workbook contains 10 sheets covering:

- Participant information and consent
- Pre-survey on current workflow
- 7 task evaluations (Planning, Upload, Cleansing, Descriptive Stats, Statistical Tests, Regression, Visualization)
- Overall feedback

### Pain Points

| Pain Point | Description | Impact |
|------------|-------------|--------|
| Manual copy-paste | Copy prompts from YuiQuery → paste to Excel, copy responses → paste to Excel | High friction, error-prone, formatting lost |
| Context switching | Constantly switching between browser (YuiQuery) and Excel application | Breaks flow, cognitive overhead |
| Manual timestamps | Enter start/end times manually | Inaccurate, easy to forget |
| Trial management | Each task has up to 10 trials with identical structure | Lots of scrolling, finding correct cells |
| Structured evaluation | Success/Failure/Partial checkboxes in Excel | Poor UX for quick evaluation |
| Rich content | Tables and visualizations in YuiQuery responses | Cannot be easily captured in Excel |

### Evidence from Actual Benchmark

From `survival_analysis_benchmark1.xlsx` (Caiden Lukan, University of Pittsburgh):

- Session involved 4+ task sheets with multiple trials each
- Notes indicate manual tracking: "This output a table for me as well"
- Time entries partially filled: "2 minutes", "__:__"
- Feedback mentions context issues: "As queries increase, YuiQuery starts to forget about past queries"

---

## 3. Current Workflow Analysis

### Excel Template Structure

```
102725_YuiQuery_CAB_Benchmarking_Format_EN_Caiden.xlsx
├── 1_Basic_Info           # Participant, consent, dataset info
├── 2_Pre_Survey           # Current workflow, expectations, method usage frequency
├── 3_Task1_Planning       # Research planning task (10 min target)
├── 4_Task2_Upload         # Data upload task (5 min target)
├── 5_Task3_Cleansing      # Data cleansing task (15 min target)
├── 6_Task4_Descriptive    # Descriptive statistics task
├── 7_Task5_Statistical    # Statistical tests task
├── 8_Task6_Regression     # Regression analysis task (20 min target)
├── 9_Task7_Visualization  # Visualization task
└── 10_Overall_Feedback    # Final ratings and comments
```

### Task Sheet Structure (repeated for each task)

Each task sheet contains:

1. **Task Description** - What to accomplish
2. **Target Time** - Expected duration
3. **Reference Results** - Traditional tool used, output to compare against
4. **Trials 1-10** - Each with:
   - Time
   - Prompt Entered
   - YuiQuery Output
   - Result (Success/Failure/Partial)
   - Notes
5. **Aggregated Metrics**
   - Total prompts
   - Total time
   - Time comparison (traditional vs YuiQuery)
   - Time saved
6. **Accuracy Check** - Pass/Fail, discrepancy details
7. **Ratings** - Prompt difficulty (1-5), Ease of use (1-5)
8. **Feedback** - Positive aspects, areas needing improvement

### Customization Example: Survival Analysis

The survival analysis benchmark adapted the template:

- Removed some general tasks
- Split Task 6 (Regression) into specialized sub-tasks:
  - Univariate tests
  - Variable filtering (p < 0.2)
  - Model comparison (ANOVA/LRT)
  - Multivariate Fractional Polynomials (MFP)
- Added tracking sheet: `Components_of_survival`

This demonstrates the need for **customizable task templates**.

---

## 4. Solution Overview

### Chrome Extension with Side Panel

A Chrome extension using the Side Panel API that:

1. **Runs alongside YuiQuery** - No context switching needed
2. **Auto-captures interactions** - Prompts and responses captured automatically
3. **Provides structured forms** - Same data structure as Excel template
4. **Tracks time automatically** - Per-trial and per-task timing
5. **Enables quick evaluation** - One-click Success/Failure/Partial
6. **Exports to Excel** - Compatible with existing analysis workflows

### Key Value Propositions

| Before (Excel) | After (Extension) |
|----------------|-------------------|
| Copy prompt → switch to Excel → paste | Auto-captured when submitted |
| Copy response → switch to Excel → paste | Auto-captured when complete |
| Type timestamp manually | Automatic start/end times |
| Scroll to find trial row | Current trial always visible |
| Checkbox in spreadsheet cell | Prominent eval buttons |
| Manual time calculations | Auto-calculated duration & savings |

---

## 5. Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Chrome Browser                                 │
│                                                                         │
│  ┌─────────────────────────────────┐  ┌──────────────────────────────┐ │
│  │                                 │  │                              │ │
│  │     YuiQuery Web Application    │  │    Extension Side Panel      │ │
│  │                                 │  │                              │ │
│  │  ┌───────────────────────────┐  │  │  ┌────────────────────────┐  │ │
│  │  │                           │  │  │  │   Session Manager      │  │ │
│  │  │    Chat Interface         │  │  │  │   - Basic info         │  │ │
│  │  │                           │  │  │  │   - Task list          │  │ │
│  │  │    [User Input Box]───────┼──┼──┼──│   - Current trial      │  │ │
│  │  │           │               │  │  │  └────────────────────────┘  │ │
│  │  │           ▼               │  │  │                              │ │
│  │  │    [AI Response]──────────┼──┼──┼──┤  ┌────────────────────────┐  │ │
│  │  │                           │  │  │  │   Trial Capture         │  │ │
│  │  └───────────────────────────┘  │  │  │   - Prompt (auto)       │  │ │
│  │                                 │  │  │   - Response (auto)     │  │ │
│  │        Content Script           │  │  │   - Timer               │  │ │
│  │        (DOM Observer)           │  │  │   - Eval buttons        │  │ │
│  │                                 │  │  │   - Notes               │  │ │
│  └─────────────────────────────────┘  │  └────────────────────────┘  │ │
│                                       │                              │ │
│                    │                  │  ┌────────────────────────┐  │ │
│                    │                  │  │   Export Manager       │  │ │
│                    │                  │  │   - JSON / XLSX / PDF  │  │ │
│                    │                  │  └────────────────────────┘  │ │
│                    │                  │                              │ │
│                    │                  └──────────────────────────────┘ │
│                    │                                                   │
│                    ▼                                                   │
│  ┌─────────────────────────────────────────────────────────────────┐  │
│  │                    Background Service Worker                     │  │
│  │                                                                  │  │
│  │   - Message routing (content script ↔ side panel)               │  │
│  │   - Storage coordination (chrome.storage.local)                 │  │
│  │   - Session persistence                                         │  │
│  │   - Export file generation                                      │  │
│  │                                                                  │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Component Communication

```
┌──────────────┐     chrome.runtime.sendMessage     ┌──────────────────┐
│              │ ─────────────────────────────────► │                  │
│   Content    │                                    │    Background    │
│   Script     │ ◄───────────────────────────────── │    Service       │
│              │     chrome.runtime.onMessage       │    Worker        │
└──────────────┘                                    └──────────────────┘
                                                            │
                                                            │ chrome.runtime
                                                            │ .sendMessage
                                                            ▼
                                                    ┌──────────────────┐
                                                    │                  │
                                                    │    Side Panel    │
                                                    │    (React App)   │
                                                    │                  │
                                                    └──────────────────┘
```

### Storage Architecture

```
chrome.storage.local (Primary - 10MB+)
├── sessions/
│   ├── {session_id_1}: BenchmarkSession
│   ├── {session_id_2}: BenchmarkSession
│   └── ...
├── templates/
│   ├── default: TaskTemplate[]
│   ├── survival_analysis: TaskTemplate[]
│   └── custom_{id}: TaskTemplate[]
└── active_session_id: string

chrome.storage.sync (Settings - 100KB, synced across devices)
├── settings/
│   ├── autoCapture: boolean
│   ├── theme: 'light' | 'dark' | 'system'
│   ├── defaultTemplate: string
│   └── shortcuts: KeyboardShortcuts
└── recent_sessions: string[] (IDs only)
```

---

## 6. Data Models

### Core Types

```typescript
// ============================================================
// SESSION
// ============================================================

interface BenchmarkSession {
  id: string;                          // UUID v4
  version: string;                     // Schema version for migrations
  createdAt: string;                   // ISO 8601
  updatedAt: string;                   // ISO 8601
  status: 'draft' | 'in_progress' | 'completed' | 'exported';

  // Sheet 1: Basic Info
  participant: Participant;
  consent: Consent;
  dataset: Dataset;
  comparison: Comparison;

  // Sheet 2: Pre-Survey (optional)
  preSurvey?: PreSurvey;

  // Sheets 3-9: Tasks
  tasks: Task[];

  // Sheet 10: Overall Feedback
  overallFeedback?: OverallFeedback;

  // Metadata
  templateUsed: string;                // Template ID
  yuiqueryVersion?: string;            // YuiQuery version if detectable
}

interface Participant {
  name: string;
  institution: string;
  specialty: string;
  date: string;                        // YYYY-MM-DD
  sessionStartTime: string;            // ISO 8601
  sessionEndTime?: string;             // ISO 8601
}

interface Consent {
  publishResults: 'realName' | 'anonymized' | 'doNotPublish' | null;
  useComments: 'realName' | 'anonymized' | 'doNotUse' | null;
  comments?: string;
}

interface Dataset {
  type: 'pastData' | 'mendeley' | 'synthea' | 'other' | null;
  typeOther?: string;                  // If type === 'other'
  description: string;
  rows?: number;
  columns?: number;
  url?: string;
}

interface Comparison {
  target: 'myPastPaper' | 'mendeleyPaper' | 'otherPaper' | 'newResults' | null;
  paperTitleUrl?: string;
  traditionalTool: 'R' | 'SAS' | 'Stata' | 'SPSS' | 'Python' | 'Excel' | 'other' | null;
  traditionalToolOther?: string;       // If traditionalTool === 'other'
}

// ============================================================
// PRE-SURVEY
// ============================================================

interface PreSurvey {
  // Current Workflow
  analysisFrequency: 'daily' | 'severalPerWeek' | 'oncePerWeek' | 'oncePerMonth' | 'lessFrequently' | null;
  typicalDatasetSize: '<100' | '100-1000' | '1000-10000' | '10000-100000' | '>100000' | null;
  primaryDataTypes: DataType[];        // Multi-select

  // Challenges
  timeConsumingParts: WorkflowPart[];  // Multi-select
  biggestChallenge: string;
  idealFeatures: string;

  // Expectations
  expectedFeatures: ExpectedFeature[]; // Multi-select

  // Method Usage (1-5 ratings)
  methodUsage: MethodUsageRating[];
}

type DataType = 'ehr' | 'clinicalTrials' | 'surveys' | 'publicDb' | 'registry' | 'genomic' | 'other';
type WorkflowPart = 'cleansing' | 'integration' | 'coding' | 'runningTests' | 'interpretation' | 'visualization' | 'formatting' | 'sharing';
type ExpectedFeature = 'fastAnalysis' | 'noCode' | 'dataSecurity' | 'statisticalAccuracy' | 'visualization' | 'autoTables' | 'reproducibility' | 'collaboration' | 'historyManagement';

interface MethodUsageRating {
  method: string;
  category: string;
  usageFrequency: 1 | 2 | 3 | 4 | 5 | null;
  importance: 1 | 2 | 3 | 4 | 5 | null;
}

// ============================================================
// TASK
// ============================================================

interface Task {
  id: string;                          // UUID v4
  templateId: string;                  // Reference to task template
  order: number;                       // Display order

  // Task Definition
  name: string;
  description: string;
  targetTimeMinutes: number;

  // Reference (Traditional Tool)
  traditionalTool: {
    toolUsed: string;
    referenceResults: string;          // Pasted output from traditional tool
  };

  // Trials
  trials: Trial[];

  // Aggregated Metrics (calculated)
  metrics: TaskMetrics;

  // Evaluation
  accuracy: {
    overall: 'pass' | 'fail' | null;
    discrepancyDetails?: string;
  };

  ratings: {
    promptDifficulty: 1 | 2 | 3 | 4 | 5 | null;
    easeOfUse: 1 | 2 | 3 | 4 | 5 | null;
  };

  feedback: {
    positiveAspects: string;
    areasNeedingImprovement: string;
  };

  // Status
  status: 'not_started' | 'in_progress' | 'completed';
}

interface TaskMetrics {
  totalPrompts: number;
  totalTimeSeconds: number;
  traditionalTimeMinutes: number;      // User-entered estimate
  timeSavedMinutes: number;            // Calculated
  percentReduction: number;            // Calculated
}

// ============================================================
// TRIAL
// ============================================================

interface Trial {
  id: string;                          // UUID v4
  number: number;                      // 1-indexed trial number

  // Timing
  startTime: string;                   // ISO 8601
  endTime?: string;                    // ISO 8601
  durationSeconds?: number;            // Calculated

  // Capture
  promptEntered: string;
  yuiqueryOutput: string;
  outputScreenshots?: Screenshot[];    // For tables/charts

  // Evaluation
  result: 'success' | 'failure' | 'partial' | null;
  notes: string;

  // Metadata
  captureMethod: 'auto' | 'manual';    // How data was captured
}

interface Screenshot {
  id: string;
  dataUrl: string;                     // Base64 encoded image
  caption?: string;
  timestamp: string;
}

// ============================================================
// OVERALL FEEDBACK
// ============================================================

interface OverallFeedback {
  // Overall Experience
  overallSatisfaction: 1 | 2 | 3 | 4 | 5 | null;
  wouldRecommend: 1 | 2 | 3 | 4 | 5 | null;

  // Comparison
  comparedToTraditional: 'muchBetter' | 'better' | 'same' | 'worse' | 'muchWorse' | null;

  // Open-ended
  mostValuableFeature: string;
  biggestLimitation: string;
  suggestedImprovements: string;
  additionalComments: string;

  // Would use again
  wouldUseAgain: 'yes' | 'no' | 'maybe' | null;
  useCases: string;                    // For what types of analysis
}

// ============================================================
// TEMPLATES
// ============================================================

interface TaskTemplate {
  id: string;
  name: string;
  description: string;
  targetTimeMinutes: number;
  category: string;                    // e.g., 'planning', 'analysis', 'visualization'
}

interface BenchmarkTemplate {
  id: string;
  name: string;
  description: string;
  version: string;
  tasks: TaskTemplate[];
  createdAt: string;
  isBuiltIn: boolean;                  // vs custom user template
}

// ============================================================
// MESSAGES (Content Script ↔ Background ↔ Side Panel)
// ============================================================

type MessageType =
  | { type: 'PROMPT_CAPTURED'; payload: { content: string; timestamp: string } }
  | { type: 'RESPONSE_CAPTURED'; payload: { content: string; timestamp: string } }
  | { type: 'RESPONSE_STREAMING'; payload: { content: string } }
  | { type: 'SCREENSHOT_CAPTURED'; payload: Screenshot }
  | { type: 'REQUEST_CAPTURE_STATUS' }
  | { type: 'SET_CAPTURE_ENABLED'; payload: { enabled: boolean } }
  | { type: 'CAPTURE_STATUS'; payload: { enabled: boolean; connected: boolean } };
```

### Default Task Templates

```typescript
// Default benchmark template (matching original Excel)
const DEFAULT_BENCHMARK_TEMPLATE: BenchmarkTemplate = {
  id: 'default',
  name: 'Standard YuiQuery Benchmark',
  description: 'Standard CAB benchmarking tasks',
  version: '1.0',
  isBuiltIn: true,
  createdAt: '2025-10-27T00:00:00Z',
  tasks: [
    {
      id: 'task1_planning',
      name: 'Research Planning',
      description: 'Use YuiQuery to develop a research analysis plan. Examples: Which variables to use, which statistical methods are appropriate, is sample size sufficient, etc.',
      targetTimeMinutes: 10,
      category: 'planning'
    },
    {
      id: 'task2_upload',
      name: 'Data Upload',
      description: 'Upload CSV file to YuiQuery and verify data structure.',
      targetTimeMinutes: 5,
      category: 'data'
    },
    {
      id: 'task3_cleansing',
      name: 'Data Cleansing',
      description: 'Perform cleansing tasks such as handling missing values, detecting outliers, and converting data types.',
      targetTimeMinutes: 15,
      category: 'data'
    },
    {
      id: 'task4_descriptive',
      name: 'Descriptive Statistics',
      description: 'Calculate descriptive statistics for the dataset.',
      targetTimeMinutes: 15,
      category: 'analysis'
    },
    {
      id: 'task5_statistical',
      name: 'Statistical Tests',
      description: 'Perform appropriate statistical tests (t-test, chi-square, etc.).',
      targetTimeMinutes: 20,
      category: 'analysis'
    },
    {
      id: 'task6_regression',
      name: 'Regression Analysis',
      description: 'Perform regression analysis appropriate for the data.',
      targetTimeMinutes: 20,
      category: 'analysis'
    },
    {
      id: 'task7_visualization',
      name: 'Visualization',
      description: 'Create visualizations to present the analysis results.',
      targetTimeMinutes: 15,
      category: 'visualization'
    }
  ]
};

// Survival analysis template (based on actual benchmark)
const SURVIVAL_ANALYSIS_TEMPLATE: BenchmarkTemplate = {
  id: 'survival_analysis',
  name: 'Survival Analysis Benchmark',
  description: 'Specialized tasks for survival analysis benchmarking',
  version: '1.0',
  isBuiltIn: true,
  createdAt: '2025-10-31T00:00:00Z',
  tasks: [
    {
      id: 'task1_planning',
      name: 'Research Planning',
      description: 'Use YuiQuery to develop a survival analysis plan.',
      targetTimeMinutes: 10,
      category: 'planning'
    },
    {
      id: 'task2_upload',
      name: 'Data Upload',
      description: 'Upload clinical outcomes CSV file and verify structure.',
      targetTimeMinutes: 5,
      category: 'data'
    },
    {
      id: 'task6_univariate',
      name: 'Univariate Tests',
      description: 'Perform univariate Cox regression tests on all variables.',
      targetTimeMinutes: 20,
      category: 'analysis'
    },
    {
      id: 'task6_threshold',
      name: 'Variable Selection (p < 0.2)',
      description: 'Identify variables with alpha < 0.2 for multivariate analysis.',
      targetTimeMinutes: 10,
      category: 'analysis'
    },
    {
      id: 'task6_model_comparison',
      name: 'Model Comparison',
      description: 'Perform ANOVA and Likelihood ratio tests to compare nested models.',
      targetTimeMinutes: 35,
      category: 'analysis'
    },
    {
      id: 'task6_mfp',
      name: 'Multivariate Fractional Polynomials',
      description: 'Perform MFP analysis to identify non-linear relationships.',
      targetTimeMinutes: 20,
      category: 'analysis'
    },
    {
      id: 'task6_stepwise',
      name: 'Stepwise Selection',
      description: 'Perform stepwise variable selection.',
      targetTimeMinutes: 15,
      category: 'analysis'
    },
    {
      id: 'task6_interactions',
      name: 'Interaction Analysis',
      description: 'Test for significant interactions between variables.',
      targetTimeMinutes: 20,
      category: 'analysis'
    }
  ]
};
```

---

## 7. Feature Requirements

### Phase 1: MVP (Core Value)

| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| F1.1 | Side Panel UI | Chrome side panel that opens alongside YuiQuery | P0 |
| F1.2 | Session Creation | Create new benchmark session with basic info | P0 |
| F1.3 | Participant Form | Form matching Excel Sheet 1 (name, institution, etc.) | P0 |
| F1.4 | Dataset Info Form | Dataset type, description, size fields | P0 |
| F1.5 | Task List View | Display all tasks with status indicators | P0 |
| F1.6 | Task Detail View | View/edit single task with all trials | P0 |
| F1.7 | Trial Creation | Add new trial to a task | P0 |
| F1.8 | Manual Capture | Copy-paste fields for prompt and response | P0 |
| F1.9 | Trial Timer | Auto-start timer, display elapsed time | P0 |
| F1.10 | Quick Evaluation | Success/Failure/Partial buttons | P0 |
| F1.11 | Trial Notes | Text field for notes per trial | P0 |
| F1.12 | Local Storage | Persist session data in chrome.storage.local | P0 |
| F1.13 | JSON Export | Export session as JSON file | P0 |
| F1.14 | Session Resume | Load and continue previous session | P0 |

### Phase 2: Auto-Capture

| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| F2.1 | Content Script | Inject into YuiQuery pages | P1 |
| F2.2 | Prompt Detection | Detect when user submits a prompt | P1 |
| F2.3 | Response Detection | Detect when AI response is complete | P1 |
| F2.4 | Auto-Populate | Automatically fill trial fields | P1 |
| F2.5 | Capture Toggle | Enable/disable auto-capture | P1 |
| F2.6 | Capture Indicator | Visual indicator when capture is active | P1 |
| F2.7 | Manual Override | Skip or edit auto-captured content | P1 |
| F2.8 | Connection Status | Show if content script is connected | P1 |

### Phase 3: Export & Templates

| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| F3.1 | Excel Export | Export to .xlsx matching original format | P2 |
| F3.2 | Template Selection | Choose from built-in templates | P2 |
| F3.3 | Custom Templates | Create and save custom task templates | P2 |
| F3.4 | Template Library | Browse and manage templates | P2 |
| F3.5 | PDF Report | Generate formatted PDF summary | P2 |
| F3.6 | Screenshot Capture | Capture tables/charts as images | P2 |

### Phase 4: Polish & Advanced

| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| F4.1 | Keyboard Shortcuts | Hotkeys for common actions | P3 |
| F4.2 | Comparison View | Side-by-side traditional vs YuiQuery | P3 |
| F4.3 | Analytics Dashboard | Summary stats across sessions | P3 |
| F4.4 | Session Search | Search across saved sessions | P3 |
| F4.5 | Dark Mode | Dark theme option | P3 |
| F4.6 | Localization | Japanese language support | P3 |
| F4.7 | Cloud Backup | Optional cloud sync | P3 |

### User Stories

#### MVP User Stories

```
US1.1: As a researcher, I want to create a new benchmark session so that I can start evaluating YuiQuery.

US1.2: As a researcher, I want to fill in my participant information so that the benchmark results are properly attributed.

US1.3: As a researcher, I want to see all tasks in a list so that I can track my progress through the benchmark.

US1.4: As a researcher, I want to start a trial and have the timer begin automatically so that I don't have to manually track time.

US1.5: As a researcher, I want to paste the prompt I entered into YuiQuery so that it's recorded in the benchmark.

US1.6: As a researcher, I want to paste YuiQuery's response so that I can compare it later.

US1.7: As a researcher, I want to quickly mark a trial as Success/Failure/Partial so that I can continue without disruption.

US1.8: As a researcher, I want to add notes to a trial so that I can record observations.

US1.9: As a researcher, I want my session to be saved automatically so that I don't lose work.

US1.10: As a researcher, I want to export my session as JSON so that I can analyze the data programmatically.

US1.11: As a researcher, I want to resume a previous session so that I can continue an interrupted benchmark.
```

#### Auto-Capture User Stories

```
US2.1: As a researcher, I want prompts to be captured automatically when I submit them to YuiQuery so that I don't have to copy-paste.

US2.2: As a researcher, I want responses to be captured automatically when YuiQuery finishes responding so that I don't have to copy-paste.

US2.3: As a researcher, I want to toggle auto-capture on/off so that I can control when capturing happens.

US2.4: As a researcher, I want to see a visual indicator when auto-capture is active so that I know my interactions are being recorded.

US2.5: As a researcher, I want to edit auto-captured content so that I can correct any errors.
```

---

## 8. User Interface Design

### Side Panel Layout

```
┌────────────────────────────────────────┐
│ ┌────────────────────────────────────┐ │
│ │ HEADER                             │ │
│ │ Session name, timer, export button │ │
│ └────────────────────────────────────┘ │
│ ┌────────────────────────────────────┐ │
│ │ PROGRESS BAR                       │ │
│ │ Visual task completion indicator   │ │
│ └────────────────────────────────────┘ │
│ ┌────────────────────────────────────┐ │
│ │ TASK NAVIGATION                    │ │
│ │ Collapsible task list with status  │ │
│ │                                    │ │
│ │ ▼ Task 1: Planning        [✓]     │ │
│ │   └─ 2 trials                      │ │
│ │ ▶ Task 2: Upload          [●]     │ │
│ │ ▶ Task 3: Cleansing       [ ]     │ │
│ │ ...                                │ │
│ └────────────────────────────────────┘ │
│ ┌────────────────────────────────────┐ │
│ │ MAIN CONTENT AREA                  │ │
│ │                                    │ │
│ │ Current task/trial details         │ │
│ │ Capture fields                     │ │
│ │ Evaluation controls                │ │
│ │ Notes                              │ │
│ │                                    │ │
│ └────────────────────────────────────┘ │
│ ┌────────────────────────────────────┐ │
│ │ FOOTER                             │ │
│ │ Action buttons (New Trial, etc.)   │ │
│ └────────────────────────────────────┘ │
└────────────────────────────────────────┘
```

### Screen: Session Setup

```
┌────────────────────────────────────────┐
│  YuiQuery Benchmark                    │
│  ════════════════════════════════════  │
│                                        │
│  New Session                           │
│  ──────────────────────────────────    │
│                                        │
│  Template:                             │
│  ┌──────────────────────────────────┐  │
│  │ Standard YuiQuery Benchmark    ▼ │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ── Participant Information ──         │
│                                        │
│  Name:                                 │
│  ┌──────────────────────────────────┐  │
│  │                                  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Institution:                          │
│  ┌──────────────────────────────────┐  │
│  │                                  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Specialty:                            │
│  ┌──────────────────────────────────┐  │
│  │                                  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ── Dataset Information ──             │
│                                        │
│  Data Type:                            │
│  ○ Past data  ○ Mendeley  ○ Synthea   │
│  ○ Other: [____________]              │
│                                        │
│  Description:                          │
│  ┌──────────────────────────────────┐  │
│  │                                  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Size: [____] rows × [____] columns    │
│                                        │
│  ── Comparison ──                      │
│                                        │
│  Traditional Tool:                     │
│  ○ R  ○ SAS  ○ Stata  ○ SPSS          │
│  ○ Python  ○ Excel  ○ Other           │
│                                        │
│         [Start Benchmark Session]      │
│                                        │
└────────────────────────────────────────┘
```

### Screen: Active Trial

```
┌────────────────────────────────────────┐
│  YuiQuery Benchmark        [Export ▼]  │
│  ════════════════════════════════════  │
│  Survival Analysis Study               │
│  Started: 13:28 │ Elapsed: 00:45:32    │
│  ──────────────────────────────────    │
│  Progress: ████████░░░░ 5/8 tasks      │
│                                        │
│  ▼ Task 6: Univariate         [✓]     │
│    └─ 1 trial • 3 min                  │
│  ▼ Task 7: Variables < 0.2    [✓]     │
│    └─ 1 trial • 2 min                  │
│  ▼ Task 8: Model Comparison   [●]     │
│    ├─ Trial 1 ✓ 2 min                  │
│    ├─ Trial 2 ✓ 2 min                  │
│    └─ Trial 3   ← active               │
│    Task 9: MFP                [ ]      │
│                                        │
│  ════════════════════════════════════  │
│  TRIAL 3                    ⏱ 02:15   │
│  ──────────────────────────────────    │
│                                        │
│  Prompt:                    [Auto ●]   │
│  ┌──────────────────────────────────┐  │
│  │ Can you perform an ANOVA between│  │
│  │ model 1 and model 2             │  │
│  │                                  │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Response:                             │
│  ┌──────────────────────────────────┐  │
│  │ The likelihood ratio test        │  │
│  │ (ANOVA for nested Cox models)    │  │
│  │ comparing the full model...      │  │
│  │                                  │  │
│  │ • LR Statistic: 0.015           │  │
│  │ • Degrees of Freedom: 2         │  │
│  │ • p-value: 0.9923               │  │
│  │                                  │  │
│  │ [View Full] [📷 Screenshot]      │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Result:                               │
│  ┌─────────┐┌─────────┐┌─────────┐    │
│  │ ✓ Pass  ││ ✗ Fail  ││ ~ Part  │    │
│  └─────────┘└─────────┘└─────────┘    │
│                                        │
│  Notes:                                │
│  ┌──────────────────────────────────┐  │
│  │ This worked; someone without     │  │
│  │ modeling background would not    │  │
│  │ know the right terminology...    │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ──────────────────────────────────    │
│  [+ New Trial]        [Complete Task]  │
│                                        │
└────────────────────────────────────────┘
```

### Screen: Task Summary (After Completion)

```
┌────────────────────────────────────────┐
│  Task 8: Model Comparison      [Edit]  │
│  ════════════════════════════════════  │
│                                        │
│  Status: ✓ Completed                   │
│                                        │
│  ── Trials ──                          │
│  ┌──────────────────────────────────┐  │
│  │ #1  ✓ Pass   2 min  Drop cvd... │  │
│  │ #2  ~ Part   2 min  Tell me...  │  │
│  │ #3  ✓ Pass   2 min  ANOVA...    │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ── Time Comparison ──                 │
│  ┌──────────────────────────────────┐  │
│  │ Traditional (R):      35 min     │  │
│  │ YuiQuery:              6 min     │  │
│  │ Time Saved:       29 min (83%)   │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ── Accuracy ──                        │
│  Overall: ○ Pass  ○ Fail               │
│  Details: [________________________]   │
│                                        │
│  ── Ratings ──                         │
│  Prompt Difficulty:  ① ② ③ ④ ⑤        │
│  Ease of Use:        ① ② ③ ④ ⑤        │
│                                        │
│  ── Feedback ──                        │
│  Positive:                             │
│  ┌──────────────────────────────────┐  │
│  │ ANOVA worked correctly once...   │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Needs Improvement:                    │
│  ┌──────────────────────────────────┐  │
│  │ Context memory issues with       │  │
│  │ multiple models...               │  │
│  └──────────────────────────────────┘  │
│                                        │
│  [← Previous Task]    [Next Task →]    │
│                                        │
└────────────────────────────────────────┘
```

### Component Specifications

#### Timer Component

```
┌─────────────────────┐
│  ⏱ 02:15           │  Running state (green pulse)
│  [Pause] [Reset]   │
└─────────────────────┘

┌─────────────────────┐
│  ⏸ 02:15           │  Paused state (yellow)
│  [Resume] [Reset]  │
└─────────────────────┘
```

#### Quick Evaluation Buttons

```
┌───────────┐ ┌───────────┐ ┌───────────┐
│  ✓ Pass   │ │  ✗ Fail   │ │  ~ Partial│
│  (green)  │ │  (red)    │ │  (yellow) │
└───────────┘ └───────────┘ └───────────┘

Selected state: filled background, white text
Unselected: outlined, colored text
```

#### Capture Toggle

```
Auto-Capture: [●━━━━] ON    (green dot, connected)
Auto-Capture: [━━━━○] OFF   (gray)
Auto-Capture: [!━━━━] ERROR (red, disconnected)
```

#### Progress Indicators

Task Status Icons:
- `[ ]` Not started (empty circle)
- `[●]` In progress (filled dot, blue)
- `[✓]` Completed (checkmark, green)
- `[!]` Has issues (exclamation, yellow)

Trial Status Icons:
- `○` Not evaluated
- `✓` Pass (green)
- `✗` Fail (red)
- `~` Partial (yellow)

---

## 9. Technical Specifications

### Browser Compatibility

| Browser | Version | Support Level |
|---------|---------|---------------|
| Chrome | 116+ | Full (Side Panel API) |
| Edge | 116+ | Full (Chromium-based) |
| Firefox | - | Not supported (no Side Panel API) |
| Safari | - | Not supported |

### Manifest V3 Configuration

```json
{
  "manifest_version": 3,
  "name": "YuiQuery Benchmark",
  "version": "1.0.0",
  "description": "Benchmarking tool for YuiQuery evaluation studies",

  "permissions": [
    "storage",
    "sidePanel",
    "activeTab",
    "scripting"
  ],

  "host_permissions": [
    "https://*.yuiquery.com/*",
    "https://*.yuimedi.com/*"
  ],

  "background": {
    "service_worker": "background.js",
    "type": "module"
  },

  "side_panel": {
    "default_path": "sidepanel.html"
  },

  "content_scripts": [
    {
      "matches": ["https://*.yuiquery.com/*", "https://*.yuimedi.com/*"],
      "js": ["content.js"],
      "css": ["content.css"],
      "run_at": "document_idle"
    }
  ],

  "action": {
    "default_icon": {
      "16": "icons/icon-16.png",
      "48": "icons/icon-48.png",
      "128": "icons/icon-128.png"
    },
    "default_title": "YuiQuery Benchmark"
  },

  "icons": {
    "16": "icons/icon-16.png",
    "48": "icons/icon-48.png",
    "128": "icons/icon-128.png"
  }
}
```

### Technology Stack

| Layer | Technology | Version | Rationale |
|-------|------------|---------|-----------|
| Framework | React | 18.x | Component-based, large ecosystem |
| Build Tool | Vite | 5.x | Fast HMR, good extension support |
| Extension Plugin | CRXJS | 2.x | Vite plugin for Chrome extensions |
| Language | TypeScript | 5.x | Type safety, better DX |
| State Management | Zustand | 4.x | Lightweight, works with chrome.storage |
| Styling | Tailwind CSS | 3.x | Utility-first, small bundle |
| Excel Export | SheetJS (xlsx) | 0.20.x | Robust Excel generation |
| PDF Export | jsPDF | 2.x | PDF generation |
| Icons | Lucide React | latest | Consistent icon set |
| Testing | Vitest | 1.x | Fast, Vite-native |
| E2E Testing | Playwright | 1.x | Extension testing support |

### Storage Limits

| Storage Type | Limit | Usage |
|--------------|-------|-------|
| chrome.storage.local | 10MB (unlimited with permission) | Session data, templates |
| chrome.storage.sync | 100KB total, 8KB per item | Settings, preferences |
| IndexedDB | Browser-dependent (~50MB+) | Future: large datasets, images |

### Performance Requirements

| Metric | Target | Measurement |
|--------|--------|-------------|
| Side panel load time | < 500ms | Time to interactive |
| Auto-capture latency | < 100ms | Prompt detection to storage |
| Session save | < 200ms | Debounced writes |
| Export generation | < 3s | For typical session |
| Memory usage | < 50MB | Extension total |

---

## 10. Project Structure

```
yuiquery-benchmark-extension/
├── .github/
│   └── workflows/
│       └── ci.yml                     # CI/CD pipeline
│
├── docs/
│   ├── PRD.md                         # This document
│   ├── ARCHITECTURE.md                # Technical deep-dive
│   └── CHANGELOG.md                   # Version history
│
├── public/
│   ├── icons/
│   │   ├── icon-16.png
│   │   ├── icon-48.png
│   │   └── icon-128.png
│   └── _locales/
│       ├── en/
│       │   └── messages.json
│       └── ja/
│           └── messages.json
│
├── src/
│   ├── background/
│   │   ├── index.ts                   # Service worker entry
│   │   ├── messageHandler.ts          # Message routing
│   │   └── storageManager.ts          # Storage operations
│   │
│   ├── content/
│   │   ├── index.ts                   # Content script entry
│   │   ├── captureEngine.ts           # DOM observation
│   │   ├── selectors.ts               # YuiQuery DOM selectors
│   │   └── styles.css                 # Injected styles (minimal)
│   │
│   ├── sidepanel/
│   │   ├── index.html                 # Side panel HTML
│   │   ├── main.tsx                   # React entry point
│   │   ├── App.tsx                    # Root component
│   │   │
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Navigation.tsx
│   │   │   │   ├── MainContent.tsx
│   │   │   │   └── Footer.tsx
│   │   │   │
│   │   │   ├── session/
│   │   │   │   ├── SessionSetup.tsx
│   │   │   │   ├── ParticipantForm.tsx
│   │   │   │   ├── DatasetForm.tsx
│   │   │   │   ├── ConsentForm.tsx
│   │   │   │   └── SessionList.tsx
│   │   │   │
│   │   │   ├── tasks/
│   │   │   │   ├── TaskList.tsx
│   │   │   │   ├── TaskCard.tsx
│   │   │   │   ├── TaskDetail.tsx
│   │   │   │   ├── TaskMetrics.tsx
│   │   │   │   └── TaskFeedback.tsx
│   │   │   │
│   │   │   ├── trials/
│   │   │   │   ├── TrialList.tsx
│   │   │   │   ├── TrialCard.tsx
│   │   │   │   ├── TrialCapture.tsx
│   │   │   │   ├── TrialEval.tsx
│   │   │   │   └── TrialNotes.tsx
│   │   │   │
│   │   │   ├── common/
│   │   │   │   ├── Timer.tsx
│   │   │   │   ├── Rating.tsx
│   │   │   │   ├── CaptureToggle.tsx
│   │   │   │   ├── ProgressBar.tsx
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Select.tsx
│   │   │   │   ├── TextArea.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   └── Toast.tsx
│   │   │   │
│   │   │   └── export/
│   │   │       ├── ExportButton.tsx
│   │   │       ├── ExportModal.tsx
│   │   │       └── ExportPreview.tsx
│   │   │
│   │   ├── hooks/
│   │   │   ├── useSession.ts
│   │   │   ├── useTask.ts
│   │   │   ├── useTrial.ts
│   │   │   ├── useTimer.ts
│   │   │   ├── useCapture.ts
│   │   │   ├── useExport.ts
│   │   │   └── useStorage.ts
│   │   │
│   │   ├── store/
│   │   │   ├── index.ts               # Store configuration
│   │   │   ├── sessionStore.ts        # Session state
│   │   │   ├── uiStore.ts             # UI state
│   │   │   └── settingsStore.ts       # User settings
│   │   │
│   │   ├── pages/
│   │   │   ├── HomePage.tsx           # Session list / new session
│   │   │   ├── SessionPage.tsx        # Active session
│   │   │   ├── TaskPage.tsx           # Task detail
│   │   │   └── SettingsPage.tsx       # Extension settings
│   │   │
│   │   └── styles/
│   │       ├── globals.css            # Global styles + Tailwind
│   │       └── components.css         # Component-specific
│   │
│   ├── shared/
│   │   ├── types/
│   │   │   ├── session.ts             # Core data types
│   │   │   ├── messages.ts            # Message types
│   │   │   └── templates.ts           # Template types
│   │   │
│   │   ├── templates/
│   │   │   ├── defaultBenchmark.ts    # Standard template
│   │   │   ├── survivalAnalysis.ts    # Survival analysis template
│   │   │   └── index.ts               # Template registry
│   │   │
│   │   ├── utils/
│   │   │   ├── storage.ts             # chrome.storage wrapper
│   │   │   ├── exportExcel.ts         # XLSX generation
│   │   │   ├── exportJson.ts          # JSON export
│   │   │   ├── exportPdf.ts           # PDF generation
│   │   │   ├── timing.ts              # Duration calculations
│   │   │   ├── id.ts                  # UUID generation
│   │   │   └── validation.ts          # Data validation
│   │   │
│   │   └── constants/
│   │       ├── index.ts               # App constants
│   │       └── defaults.ts            # Default values
│   │
│   └── assets/
│       └── images/
│           └── logo.svg
│
├── tests/
│   ├── unit/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── store/
│   │   └── utils/
│   └── e2e/
│       ├── session.spec.ts
│       ├── capture.spec.ts
│       └── export.spec.ts
│
├── .eslintrc.cjs
├── .prettierrc
├── .gitignore
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── vite.config.ts
└── README.md
```

---

## 11. Development Phases

### Phase 1: MVP (Weeks 1-2)

**Goal:** Functional side panel with manual data entry, replacing Excel workflow.

#### Week 1: Foundation

| Day | Tasks |
|-----|-------|
| 1-2 | Project setup: Vite + React + TypeScript + CRXJS |
| 2-3 | Manifest V3 configuration, side panel registration |
| 3-4 | Basic layout components (Header, Navigation, MainContent) |
| 4-5 | Session creation flow, participant form |

#### Week 2: Core Features

| Day | Tasks |
|-----|-------|
| 1-2 | Task list and task detail views |
| 2-3 | Trial creation, manual capture fields |
| 3-4 | Timer component, quick evaluation buttons |
| 4-5 | Local storage persistence, JSON export |

**Deliverables:**
- [ ] Working side panel in Chrome
- [ ] Session creation with participant info
- [ ] Task list with status tracking
- [ ] Trial management with manual input
- [ ] Timer functionality
- [ ] Evaluation buttons
- [ ] Notes field
- [ ] Session persistence
- [ ] JSON export

### Phase 2: Auto-Capture (Weeks 3-4)

**Goal:** Automatic capture of YuiQuery interactions.

#### Week 3: Content Script

| Day | Tasks |
|-----|-------|
| 1-2 | Content script injection, DOM analysis of YuiQuery |
| 2-3 | Prompt detection (form submission observation) |
| 3-4 | Response detection (streaming completion) |
| 4-5 | Message passing to side panel |

#### Week 4: Integration

| Day | Tasks |
|-----|-------|
| 1-2 | Auto-populate trial fields |
| 2-3 | Capture toggle, status indicator |
| 3-4 | Manual override, edit captured content |
| 4-5 | Error handling, reconnection logic |

**Deliverables:**
- [ ] Content script active on YuiQuery
- [ ] Automatic prompt capture
- [ ] Automatic response capture
- [ ] Capture toggle control
- [ ] Visual capture indicator
- [ ] Edit/override captured content

### Phase 3: Export & Templates (Weeks 5-6)

**Goal:** Full Excel export matching original format, template system.

#### Week 5: Excel Export

| Day | Tasks |
|-----|-------|
| 1-2 | SheetJS integration, basic workbook creation |
| 2-3 | Sheet 1 (Basic Info) formatting |
| 3-4 | Task sheets formatting (matching Excel structure) |
| 4-5 | Overall feedback sheet, styling |

#### Week 6: Templates

| Day | Tasks |
|-----|-------|
| 1-2 | Template data structure, built-in templates |
| 2-3 | Template selection UI |
| 3-4 | Custom template creation |
| 4-5 | Template management (save, delete, export) |

**Deliverables:**
- [ ] Excel export matching original format
- [ ] Built-in templates (Standard, Survival Analysis)
- [ ] Template selection during session creation
- [ ] Custom template creation
- [ ] Template library management

### Phase 4: Polish (Weeks 7-8)

**Goal:** Enhanced UX, additional features, testing.

#### Week 7: UX Improvements

| Day | Tasks |
|-----|-------|
| 1-2 | Keyboard shortcuts |
| 2-3 | Screenshot capture for tables |
| 3-4 | Session search and filtering |
| 4-5 | Dark mode |

#### Week 8: Testing & Documentation

| Day | Tasks |
|-----|-------|
| 1-2 | Unit tests for critical paths |
| 2-3 | E2E tests with Playwright |
| 3-4 | Documentation, user guide |
| 4-5 | Bug fixes, performance optimization |

**Deliverables:**
- [ ] Keyboard shortcuts
- [ ] Screenshot capture
- [ ] Search functionality
- [ ] Dark mode
- [ ] Test coverage > 70%
- [ ] User documentation
- [ ] Performance optimized

---

## 12. Success Metrics

### Quantitative Metrics

| Metric | Target | Measurement Method |
|--------|--------|-------------------|
| Time to complete benchmark | 50% reduction | Compare with Excel workflow |
| Copy-paste actions | 90% reduction | User observation |
| Data entry errors | 80% reduction | Compare exported data quality |
| Session completion rate | > 90% | Analytics |
| Export success rate | 100% | Error tracking |

### Qualitative Metrics

| Metric | Target | Measurement Method |
|--------|--------|-------------------|
| User satisfaction | > 4/5 | Post-benchmark survey |
| Ease of use | > 4/5 | SUS score |
| Would recommend | > 80% | NPS-style question |
| Preferred over Excel | > 90% | Direct comparison question |

### Technical Metrics

| Metric | Target | Measurement Method |
|--------|--------|-------------------|
| Side panel load time | < 500ms | Performance monitoring |
| Capture accuracy | > 99% | Manual verification |
| Storage reliability | 100% | Data integrity checks |
| Crash rate | < 0.1% | Error tracking |

---

## 13. Risks and Mitigations

### Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| YuiQuery DOM changes | Auto-capture breaks | Medium | Isolate selectors, version detection, graceful fallback to manual |
| Chrome API changes | Extension breaks | Low | Use stable APIs, monitor Chrome release notes |
| Storage limits exceeded | Data loss | Low | Implement data cleanup, warn users |
| Performance issues | Poor UX | Medium | Lazy loading, debouncing, profiling |

### Product Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Users prefer Excel | Low adoption | Low | Match Excel exactly, provide export |
| Learning curve too steep | Abandonment | Medium | Onboarding flow, documentation |
| Missing features | Incomplete benchmarks | Medium | Prioritize based on actual usage |
| Export format mismatch | Analysis pipeline breaks | High | Extensive testing with actual Excel files |

### Operational Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Single developer | Slow development | Medium | Modular design, documentation |
| Browser compatibility | Limited reach | Low | Focus on Chrome, document limitations |
| Maintenance burden | Technical debt | Medium | Code reviews, testing, documentation |

---

## 14. Appendix

### A. Excel Template Field Mapping

Complete mapping between Excel cells and extension data model:

#### Sheet 1: Basic Info

| Excel Field | Extension Field | Type |
|-------------|-----------------|------|
| Name | participant.name | string |
| Institution | participant.institution | string |
| Specialty | participant.specialty | string |
| Date | participant.date | date |
| Session Start Time | participant.sessionStartTime | datetime |
| Session End Time | participant.sessionEndTime | datetime |
| Publication consent | consent.publishResults | enum |
| Comments consent | consent.useComments | enum |
| Data Type | dataset.type | enum |
| Data Description | dataset.description | string |
| Data Size (rows) | dataset.rows | number |
| Data Size (columns) | dataset.columns | number |
| Data URL | dataset.url | string |
| Comparison Target | comparison.target | enum |
| Paper Title/URL | comparison.paperTitleUrl | string |
| Traditional Tool | comparison.traditionalTool | enum |

#### Task Sheets (3-9)

| Excel Field | Extension Field | Type |
|-------------|-----------------|------|
| Tool Used | task.traditionalTool.toolUsed | string |
| Reference Results | task.traditionalTool.referenceResults | string |
| Trial N - Time | task.trials[N].startTime/endTime | datetime |
| Trial N - Prompt | task.trials[N].promptEntered | string |
| Trial N - Output | task.trials[N].yuiqueryOutput | string |
| Trial N - Result | task.trials[N].result | enum |
| Trial N - Notes | task.trials[N].notes | string |
| Total Prompts | task.metrics.totalPrompts | number |
| Total Time | task.metrics.totalTimeSeconds | number |
| Traditional Time | task.metrics.traditionalTimeMinutes | number |
| YuiQuery Time | task.metrics.totalTimeSeconds | number |
| Time Saved | task.metrics.timeSavedMinutes | number |
| Overall Accuracy | task.accuracy.overall | enum |
| Discrepancy Details | task.accuracy.discrepancyDetails | string |
| Prompt Difficulty | task.ratings.promptDifficulty | 1-5 |
| Ease of Use | task.ratings.easeOfUse | 1-5 |
| Positive Aspects | task.feedback.positiveAspects | string |
| Areas Needing Improvement | task.feedback.areasNeedingImprovement | string |

### B. Keyboard Shortcuts (Phase 4)

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + N` | New trial |
| `Cmd/Ctrl + Enter` | Complete trial |
| `Cmd/Ctrl + 1` | Mark as Pass |
| `Cmd/Ctrl + 2` | Mark as Fail |
| `Cmd/Ctrl + 3` | Mark as Partial |
| `Cmd/Ctrl + S` | Force save |
| `Cmd/Ctrl + E` | Export menu |
| `Cmd/Ctrl + T` | Toggle timer |
| `Cmd/Ctrl + [` | Previous task |
| `Cmd/Ctrl + ]` | Next task |

### C. References

- Original benchmark template: `102725_YuiQuery_CAB_Benchmarking_Format_EN_Caiden.xlsx`
- Survival analysis benchmark: `survival_analysis_benchmark1.xlsx`
- Chrome Side Panel API: https://developer.chrome.com/docs/extensions/reference/sidePanel/
- Manifest V3: https://developer.chrome.com/docs/extensions/mv3/intro/
- CRXJS Vite Plugin: https://crxjs.dev/vite-plugin

---

## Approval

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Product Owner | | | |
| Tech Lead | | | |
| Stakeholder | | | |

---

*Document generated by Claude Code - Last updated: 2025-01-07*

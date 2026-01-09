import { BenchmarkTemplate } from '../types';

export const SURVIVAL_ANALYSIS_TEMPLATE: BenchmarkTemplate = {
  id: 'survival_analysis',
  name: 'Survival Analysis Benchmark',
  description: 'Specialized tasks for survival analysis benchmarking (Cox regression, model comparison, MFP)',
  version: '1.0',
  isBuiltIn: true,
  createdAt: '2025-10-31T00:00:00Z',
  tasks: [
    {
      id: 'task1_planning',
      name: 'Research Planning',
      description: 'Use YuiQuery to develop a survival analysis plan. Define outcome variable, time variable, and candidate predictors.',
      targetTimeMinutes: 10,
      category: 'planning',
    },
    {
      id: 'task2_upload',
      name: 'Data Upload',
      description: 'Upload clinical outcomes CSV file and verify data structure. Confirm survival time and event/censoring variables.',
      targetTimeMinutes: 5,
      category: 'data',
    },
    {
      id: 'task6_univariate',
      name: 'Univariate Tests',
      description: 'Perform univariate Cox regression tests on all candidate variables to identify potential predictors.',
      targetTimeMinutes: 20,
      category: 'analysis',
    },
    {
      id: 'task6_threshold',
      name: 'Variable Selection (p < 0.2)',
      description: 'Identify variables with alpha < 0.2 from univariate analysis for inclusion in multivariate model.',
      targetTimeMinutes: 10,
      category: 'analysis',
    },
    {
      id: 'task6_model_comparison',
      name: 'Model Comparison (ANOVA/LRT)',
      description: 'Iteratively compare nested models using ANOVA/Likelihood Ratio Test to identify the most parsimonious model.',
      targetTimeMinutes: 35,
      category: 'analysis',
    },
    {
      id: 'task6_mfp',
      name: 'Multivariate Fractional Polynomials',
      description: 'Perform MFP analysis to identify optimal functional forms for continuous predictors.',
      targetTimeMinutes: 20,
      category: 'analysis',
    },
    {
      id: 'task6_stepwise',
      name: 'Stepwise Selection',
      description: 'Perform stepwise variable selection (forward, backward, or both) to refine the model.',
      targetTimeMinutes: 15,
      category: 'analysis',
    },
    {
      id: 'task6_interactions',
      name: 'Interaction Analysis',
      description: 'Test for significant interactions between key predictors in the final model.',
      targetTimeMinutes: 20,
      category: 'analysis',
    },
  ],
};

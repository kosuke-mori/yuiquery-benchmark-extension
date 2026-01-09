import { BenchmarkTemplate } from '../types';

export const DEFAULT_BENCHMARK_TEMPLATE: BenchmarkTemplate = {
  id: 'default',
  name: 'Standard YuiQuery Benchmark',
  description: 'Standard CAB benchmarking tasks covering the full analysis workflow',
  version: '1.0',
  isBuiltIn: true,
  createdAt: '2025-10-27T00:00:00Z',
  tasks: [
    {
      id: 'task1_planning',
      name: 'Research Planning',
      description: 'Use YuiQuery to develop a research analysis plan. Examples: Which variables to use, which statistical methods are appropriate, is sample size sufficient, etc.',
      targetTimeMinutes: 10,
      category: 'planning',
    },
    {
      id: 'task2_upload',
      name: 'Data Upload',
      description: 'Upload CSV file to YuiQuery and verify data structure.',
      targetTimeMinutes: 5,
      category: 'data',
    },
    {
      id: 'task3_cleansing',
      name: 'Data Cleansing',
      description: 'Perform cleansing tasks such as handling missing values, detecting outliers, and converting data types.',
      targetTimeMinutes: 15,
      category: 'data',
    },
    {
      id: 'task4_descriptive',
      name: 'Descriptive Statistics',
      description: 'Calculate descriptive statistics for the dataset (mean, median, standard deviation, frequencies, etc.).',
      targetTimeMinutes: 15,
      category: 'analysis',
    },
    {
      id: 'task5_statistical',
      name: 'Statistical Tests',
      description: 'Perform appropriate statistical tests (t-test, chi-square, Mann-Whitney U, Fisher exact, etc.).',
      targetTimeMinutes: 20,
      category: 'analysis',
    },
    {
      id: 'task6_regression',
      name: 'Regression Analysis',
      description: 'Perform regression analysis appropriate for the data (linear, logistic, Cox, etc.).',
      targetTimeMinutes: 20,
      category: 'analysis',
    },
    {
      id: 'task7_visualization',
      name: 'Visualization',
      description: 'Create visualizations to present the analysis results (charts, plots, graphs).',
      targetTimeMinutes: 15,
      category: 'visualization',
    },
  ],
};

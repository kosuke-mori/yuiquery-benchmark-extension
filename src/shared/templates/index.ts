import { BenchmarkTemplate } from '../types';
import { DEFAULT_BENCHMARK_TEMPLATE } from './defaultBenchmark';
import { SURVIVAL_ANALYSIS_TEMPLATE } from './survivalAnalysis';

export const BUILT_IN_TEMPLATES: BenchmarkTemplate[] = [
  DEFAULT_BENCHMARK_TEMPLATE,
  SURVIVAL_ANALYSIS_TEMPLATE,
];

export function getTemplateById(id: string): BenchmarkTemplate | undefined {
  return BUILT_IN_TEMPLATES.find((t) => t.id === id);
}

export function getDefaultTemplate(): BenchmarkTemplate {
  return DEFAULT_BENCHMARK_TEMPLATE;
}

export { DEFAULT_BENCHMARK_TEMPLATE, SURVIVAL_ANALYSIS_TEMPLATE };

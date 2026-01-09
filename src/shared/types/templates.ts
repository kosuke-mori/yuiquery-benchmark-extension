// Template types for YuiQuery Benchmark Extension

export interface TaskTemplate {
  id: string;
  name: string;
  description: string;
  targetTimeMinutes: number;
  category: TaskCategory;
}

export type TaskCategory = 'planning' | 'data' | 'analysis' | 'visualization' | 'other';

export interface BenchmarkTemplate {
  id: string;
  name: string;
  description: string;
  version: string;
  tasks: TaskTemplate[];
  createdAt: string;
  isBuiltIn: boolean;
}

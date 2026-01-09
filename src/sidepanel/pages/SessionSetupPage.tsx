import { useState } from 'react';
import { useSessionStore, useUIStore } from '@/sidepanel/store';
import { Button, Input, Select, TextArea } from '@/sidepanel/components/common';
import { BUILT_IN_TEMPLATES } from '@/shared/templates';
import {
  DATASET_TYPE_OPTIONS,
  COMPARISON_TARGET_OPTIONS,
  TRADITIONAL_TOOL_OPTIONS,
} from '@/shared/constants';
import { DatasetType, ComparisonTarget, TraditionalTool } from '@/shared/types';

export function SessionSetupPage() {
  const { createSession } = useSessionStore();
  const { setView, showToast } = useUIStore();

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [templateId, setTemplateId] = useState(BUILT_IN_TEMPLATES[0].id);
  const [name, setName] = useState('');
  const [institution, setInstitution] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [datasetType, setDatasetType] = useState<DatasetType | ''>('');
  const [datasetDescription, setDatasetDescription] = useState('');
  const [datasetRows, setDatasetRows] = useState('');
  const [datasetCols, setDatasetCols] = useState('');
  const [comparisonTarget, setComparisonTarget] = useState<ComparisonTarget | ''>('');
  const [traditionalTool, setTraditionalTool] = useState<TraditionalTool | ''>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const template = BUILT_IN_TEMPLATES.find((t) => t.id === templateId);
      if (!template) {
        throw new Error('Template not found');
      }

      await createSession(template, {
        name,
        institution,
        specialty,
        date: new Date().toISOString().split('T')[0],
      });

      // Update dataset and comparison info
      if (datasetType || datasetDescription || datasetRows || datasetCols) {
        await useSessionStore.getState().updateDataset({
          type: datasetType || null,
          description: datasetDescription,
          rows: datasetRows ? parseInt(datasetRows) : undefined,
          columns: datasetCols ? parseInt(datasetCols) : undefined,
        });
      }

      if (comparisonTarget || traditionalTool) {
        await useSessionStore.getState().updateComparison({
          target: comparisonTarget || null,
          traditionalTool: traditionalTool || null,
        });
      }

      showToast('Session created successfully', 'success');
      setView('session');
    } catch (error) {
      showToast('Failed to create session', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">New Benchmark Session</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Template Selection */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Benchmark Template
          </label>
          <div className="space-y-2">
            {BUILT_IN_TEMPLATES.map((template) => (
              <label
                key={template.id}
                className={`
                  block p-3 rounded-lg border cursor-pointer transition-colors
                  ${templateId === template.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'}
                `}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="template"
                    value={template.id}
                    checked={templateId === template.id}
                    onChange={(e) => setTemplateId(e.target.value)}
                    className="mt-1"
                  />
                  <div>
                    <p className="font-medium text-gray-900">{template.name}</p>
                    <p className="text-sm text-gray-500">{template.description}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {template.tasks.length} tasks
                    </p>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Participant Info */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-900 border-b pb-1">
            Participant Information
          </h3>
          <Input
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
          />
          <Input
            label="Institution"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="University or organization"
          />
          <Input
            label="Specialty"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="e.g., Health outcomes research"
          />
        </div>

        {/* Dataset Info */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-900 border-b pb-1">
            Dataset Information
          </h3>
          <Select
            label="Data Type"
            value={datasetType}
            onChange={(e) => setDatasetType(e.target.value as DatasetType)}
            options={DATASET_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
            placeholder="Select data type..."
          />
          <TextArea
            label="Data Description"
            value={datasetDescription}
            onChange={(e) => setDatasetDescription(e.target.value)}
            placeholder="Brief description of your dataset"
            rows={2}
          />
          <div className="flex gap-3">
            <Input
              label="Rows"
              type="number"
              value={datasetRows}
              onChange={(e) => setDatasetRows(e.target.value)}
              placeholder="e.g., 230"
            />
            <Input
              label="Columns"
              type="number"
              value={datasetCols}
              onChange={(e) => setDatasetCols(e.target.value)}
              placeholder="e.g., 17"
            />
          </div>
        </div>

        {/* Comparison Info */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-900 border-b pb-1">
            Comparison Setup
          </h3>
          <Select
            label="Comparison Target"
            value={comparisonTarget}
            onChange={(e) => setComparisonTarget(e.target.value as ComparisonTarget)}
            options={COMPARISON_TARGET_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
            placeholder="What are you comparing against?"
          />
          <Select
            label="Traditional Tool"
            value={traditionalTool}
            onChange={(e) => setTraditionalTool(e.target.value as TraditionalTool)}
            options={TRADITIONAL_TOOL_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
            placeholder="Tool used for comparison"
          />
        </div>

        {/* Submit */}
        <div className="flex gap-2 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setView('home')}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" fullWidth disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Start Benchmark'}
          </Button>
        </div>
      </form>
    </div>
  );
}

import { useState } from 'react';
import { Plus, Clock, Target, Pause, Play, RotateCcw, Edit2, Check } from 'lucide-react';
import { useSessionStore } from '@/sidepanel/store';
import { Button, Timer, TextArea, QuickEval, Rating } from '@/sidepanel/components/common';
import { formatDurationLong, calculateTimeSaved } from '@/shared/utils/timing';
import { TrialResult } from '@/shared/types';

export function TaskView() {
  const {
    currentSession,
    currentTaskIndex,
    currentTrialIndex,
    setCurrentTrial,
    addTrial,
    updateTrial,
    setTrialResult,
    completeTrial,
    updateTaskTraditionalTool,
    updateTaskAccuracy,
    updateTaskRatings,
    updateTaskFeedback,
    completeTask,
    pauseTask,
    resumeTask,
    clearTask,
    updateTaskCustomization,
    startTimer,
  } = useSessionStore();

  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState('');

  if (!currentSession) return null;

  const task = currentSession.tasks[currentTaskIndex];
  if (!task) return null;

  const currentTrial = task.trials[currentTrialIndex];
  const totalTime = task.trials.reduce((sum, t) => sum + (t.durationSeconds || 0), 0);
  const hasCompletedTrial = task.trials.some((t) => t.isCompleted);
  const displayName = task.customName || task.name;

  const handleAddTrial = async () => {
    await addTrial(task.id);
    startTimer();
  };

  const handleTrialResultChange = async (result: TrialResult) => {
    if (currentTrial) {
      await setTrialResult(task.id, currentTrial.id, result);
    }
  };

  const handleCompleteTrial = async () => {
    if (currentTrial) {
      await completeTrial(task.id, currentTrial.id);
    }
  };

  const handlePromptChange = async (value: string) => {
    if (currentTrial) {
      await updateTrial(task.id, currentTrial.id, { promptEntered: value });
    }
  };

  const handleOutputChange = async (value: string) => {
    if (currentTrial) {
      await updateTrial(task.id, currentTrial.id, { yuiqueryOutput: value });
    }
  };

  const handleIntentChange = async (value: string) => {
    if (currentTrial) {
      await updateTrial(task.id, currentTrial.id, { intentDescription: value });
    }
  };

  const handleReliabilityChange = async (value: string) => {
    if (currentTrial) {
      await updateTrial(task.id, currentTrial.id, { reliabilityNotes: value });
    }
  };

  const handleCustomDescriptionChange = async (value: string) => {
    await updateTaskCustomization(task.id, task.customName, value);
  };

  const handleEditName = () => {
    setEditedName(displayName);
    setIsEditingName(true);
  };

  const handleSaveName = async () => {
    await updateTaskCustomization(task.id, editedName || undefined, task.customDescription);
    setIsEditingName(false);
  };

  const handlePauseResumeTask = async () => {
    if (task.isPaused) {
      await resumeTask(task.id);
    } else {
      await pauseTask(task.id);
    }
  };

  const handleClearTask = async () => {
    if (window.confirm('Are you sure you want to clear all trials and data for this task? This cannot be undone.')) {
      await clearTask(task.id);
    }
  };

  const timeSaved = task.metrics.traditionalTimeMinutes > 0
    ? calculateTimeSaved(task.metrics.traditionalTimeMinutes, totalTime)
    : null;

  return (
    <div className="p-4 space-y-4">
      {/* Task header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          {isEditingName ? (
            <div className="flex items-center gap-2 flex-1">
              <input
                type="text"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                className="flex-1 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                autoFocus
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="p-1 text-success-600 hover:bg-success-50 rounded"
              >
                <Check size={16} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-gray-900">{displayName}</h2>
              <button
                type="button"
                onClick={handleEditName}
                className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                title="Rename task"
              >
                <Edit2 size={14} />
              </button>
            </div>
          )}
          <div className="flex items-center gap-1">
            <span className={`
              text-xs px-2 py-0.5 rounded
              ${task.status === 'completed' ? 'bg-success-100 text-success-700' : ''}
              ${task.status === 'in_progress' && !task.isPaused ? 'bg-primary-100 text-primary-700' : ''}
              ${task.isPaused ? 'bg-warning-100 text-warning-700' : ''}
              ${task.status === 'not_started' ? 'bg-gray-100 text-gray-600' : ''}
            `}>
              {task.isPaused ? 'Paused' : task.status === 'completed' ? 'Completed' : task.status === 'in_progress' ? 'In Progress' : 'Not Started'}
            </span>
          </div>
        </div>

        {/* Task description - editable before trials start */}
        <div className="space-y-1">
          <p className="text-xs text-gray-500">{task.description}</p>
          {task.trials.length === 0 && (
            <TextArea
              label="Task Description (optional notes before starting)"
              value={task.customDescription || ''}
              onChange={(e) => handleCustomDescriptionChange(e.target.value)}
              placeholder="Add any notes or custom description for this task..."
              rows={2}
            />
          )}
          {task.trials.length > 0 && task.customDescription && (
            <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
              <span className="font-medium text-xs text-gray-500">Notes: </span>
              {task.customDescription}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Target size={12} />
              Target: {task.targetTimeMinutes} min
            </span>
            {totalTime > 0 && (
              <span className="flex items-center gap-1">
                <Clock size={12} />
                Actual: {formatDurationLong(totalTime)}
              </span>
            )}
          </div>

          {/* Task controls */}
          {task.status !== 'completed' && task.trials.length > 0 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePauseResumeTask}
                className={`p-1 rounded ${
                  task.isPaused
                    ? 'text-success-600 hover:bg-success-50'
                    : 'text-warning-600 hover:bg-warning-50'
                }`}
                title={task.isPaused ? 'Resume Task' : 'Pause Task'}
              >
                {task.isPaused ? <Play size={14} /> : <Pause size={14} />}
              </button>
              <button
                type="button"
                onClick={handleClearTask}
                className="p-1 text-danger-600 hover:bg-danger-50 rounded"
                title="Clear & Restart Task"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Trial section */}
      {task.trials.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <p className="text-gray-500 mb-3">No trials yet</p>
          <Button onClick={handleAddTrial}>
            <Plus size={16} className="mr-1" />
            Start First Trial
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Trial tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {task.trials.map((trial, index) => (
              <button
                key={trial.id}
                type="button"
                onClick={() => setCurrentTrial(index)}
                className={`
                  px-3 py-1 text-sm rounded-md whitespace-nowrap
                  ${index === currentTrialIndex
                    ? 'bg-primary-100 text-primary-700 font-medium'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
                `}
              >
                Trial {trial.number}
                {trial.isCompleted && (
                  <Check size={12} className="inline ml-1 text-success-500" />
                )}
                {trial.result && !trial.isCompleted && (
                  <span className={`ml-1.5 inline-block w-2 h-2 rounded-full
                    ${trial.result === 'success' ? 'bg-success-500' : ''}
                    ${trial.result === 'failure' ? 'bg-danger-500' : ''}
                    ${trial.result === 'partial' ? 'bg-warning-500' : ''}
                  `} />
                )}
              </button>
            ))}
            <Button size="sm" variant="ghost" onClick={handleAddTrial}>
              <Plus size={14} />
            </Button>
          </div>

          {/* Current trial */}
          {currentTrial && (
            <div className="space-y-4 bg-white border rounded-lg p-4">
              {/* Timer */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Trial {currentTrial.number}
                  {currentTrial.isCompleted && (
                    <span className="ml-2 text-xs text-success-600 bg-success-50 px-2 py-0.5 rounded">
                      Completed
                    </span>
                  )}
                </span>
                <Timer size="md" />
              </div>

              {/* Prompt */}
              <TextArea
                label="Prompt Entered"
                value={currentTrial.promptEntered}
                onChange={(e) => handlePromptChange(e.target.value)}
                placeholder="Paste or type the prompt you entered in YuiQuery..."
                rows={3}
                disabled={currentTrial.isCompleted}
              />

              {/* Response */}
              <TextArea
                label="YuiQuery Output"
                value={currentTrial.yuiqueryOutput}
                onChange={(e) => handleOutputChange(e.target.value)}
                placeholder="Paste the response from YuiQuery..."
                rows={4}
                disabled={currentTrial.isCompleted}
              />

              {/* Result */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Result</label>
                <QuickEval
                  value={currentTrial.result}
                  onChange={handleTrialResultChange}
                  disabled={currentTrial.isCompleted}
                />
              </div>

              {/* Intent Description */}
              <TextArea
                label="What did you intend to analyze/get help for?"
                value={currentTrial.intentDescription}
                onChange={(e) => handleIntentChange(e.target.value)}
                placeholder="Describe what you were trying to accomplish with this prompt..."
                rows={2}
                disabled={currentTrial.isCompleted}
              />

              {/* Reliability Notes */}
              <TextArea
                label="How reliable was the response?"
                value={currentTrial.reliabilityNotes}
                onChange={(e) => handleReliabilityChange(e.target.value)}
                placeholder="If it did not go well, describe how/why/in what way..."
                rows={2}
                disabled={currentTrial.isCompleted}
              />

              {/* Complete Trial Button */}
              {!currentTrial.isCompleted && (
                <Button
                  onClick={handleCompleteTrial}
                  fullWidth
                  variant="primary"
                >
                  Mark Trial as Complete
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Task completion section - only show when at least one trial is completed */}
      {hasCompletedTrial && (
        <div className="space-y-4 pt-4 border-t">
          <h3 className="text-sm font-medium text-gray-900">Task Evaluation</h3>

          {/* Time comparison */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Traditional Tool Time (minutes)
            </label>
            <input
              type="number"
              value={task.metrics.traditionalTimeMinutes || ''}
              onChange={(e) => {
                const value = parseInt(e.target.value) || 0;
                updateTaskTraditionalTool(
                  task.id,
                  task.traditionalTool.toolUsed,
                  task.traditionalTool.referenceResults
                );
                // Update metrics separately
                const updated = { ...task.metrics, traditionalTimeMinutes: value };
                useSessionStore.getState().updateTask(task.id, { metrics: updated });
              }}
              className="w-full px-3 py-1.5 text-sm border rounded-md"
              placeholder="e.g., 35"
            />
            {timeSaved && (
              <p className="text-sm text-success-600">
                Time saved: {timeSaved.savedMinutes} min ({timeSaved.percentReduction}% reduction)
              </p>
            )}
          </div>

          {/* Accuracy */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Accuracy</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => updateTaskAccuracy(task.id, 'pass', task.accuracy.discrepancyDetails)}
                className={`px-3 py-1 text-sm rounded ${
                  task.accuracy.overall === 'pass'
                    ? 'bg-success-100 text-success-700 border border-success-300'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                Pass
              </button>
              <button
                type="button"
                onClick={() => updateTaskAccuracy(task.id, 'fail', task.accuracy.discrepancyDetails)}
                className={`px-3 py-1 text-sm rounded ${
                  task.accuracy.overall === 'fail'
                    ? 'bg-danger-100 text-danger-700 border border-danger-300'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                Fail
              </button>
            </div>
          </div>

          {/* Ratings */}
          <Rating
            label="Prompt Difficulty"
            value={task.ratings.promptDifficulty}
            onChange={(v) => updateTaskRatings(task.id, v, task.ratings.easeOfUse)}
            lowLabel="Very easy"
            highLabel="Very hard"
          />
          <Rating
            label="Ease of Use"
            value={task.ratings.easeOfUse}
            onChange={(v) => updateTaskRatings(task.id, task.ratings.promptDifficulty, v)}
            lowLabel="Very hard"
            highLabel="Very easy"
          />

          {/* Feedback */}
          <TextArea
            label="Positive Aspects"
            value={task.feedback.positiveAspects}
            onChange={(e) => updateTaskFeedback(task.id, e.target.value, task.feedback.areasNeedingImprovement)}
            placeholder="What worked well?"
            rows={2}
          />
          <TextArea
            label="Areas Needing Improvement"
            value={task.feedback.areasNeedingImprovement}
            onChange={(e) => updateTaskFeedback(task.id, task.feedback.positiveAspects, e.target.value)}
            placeholder="What could be better?"
            rows={2}
          />

          {/* Complete task button */}
          {task.status !== 'completed' && (
            <Button
              onClick={() => completeTask(task.id)}
              fullWidth
              variant="success"
            >
              Mark Task as Complete
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

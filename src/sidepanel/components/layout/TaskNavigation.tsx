import { useState } from 'react';
import { ChevronDown, ChevronRight, Check, Circle, Loader } from 'lucide-react';
import { useSessionStore } from '@/sidepanel/store';
import { Task } from '@/shared/types';
import { formatDurationLong } from '@/shared/utils/timing';
import { ProgressBar } from '../common/ProgressBar';

interface TaskNavItemProps {
  task: Task;
  isActive: boolean;
  onClick: () => void;
}

function TaskNavItem({ task, isActive, onClick }: TaskNavItemProps) {
  const [isExpanded, setIsExpanded] = useState(isActive);

  const statusIcon = {
    not_started: <Circle size={14} className="text-gray-300" />,
    in_progress: <Loader size={14} className="text-primary-500 animate-spin" />,
    completed: <Check size={14} className="text-success-500" />,
  };

  const totalTime = task.trials.reduce((sum, t) => sum + (t.durationSeconds || 0), 0);

  return (
    <div className={`border-l-2 ${isActive ? 'border-primary-500' : 'border-transparent'}`}>
      <button
        type="button"
        onClick={() => {
          onClick();
          setIsExpanded(!isExpanded);
        }}
        className={`
          w-full flex items-center gap-2 px-3 py-2 text-left
          hover:bg-gray-50 transition-colors
          ${isActive ? 'bg-primary-50' : ''}
        `}
      >
        <span className="flex-shrink-0">
          {task.trials.length > 0 ? (
            isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
          ) : (
            <span className="w-3.5" />
          )}
        </span>

        {statusIcon[task.status]}

        <div className="flex-1 min-w-0">
          <p className={`text-sm truncate ${isActive ? 'font-medium text-gray-900' : 'text-gray-700'}`}>
            {task.name}
          </p>
          {task.trials.length > 0 && (
            <p className="text-xs text-gray-500">
              {task.trials.length} trial{task.trials.length !== 1 ? 's' : ''}
              {totalTime > 0 && ` · ${formatDurationLong(totalTime)}`}
            </p>
          )}
        </div>
      </button>

      {/* Trial sub-items */}
      {isExpanded && task.trials.length > 0 && (
        <div className="pl-8 pb-1">
          {task.trials.map((trial, trialIndex) => (
            <div
              key={trial.id}
              className="flex items-center gap-2 px-2 py-1 text-xs text-gray-600"
            >
              <span className={`
                w-4 h-4 rounded-full flex items-center justify-center text-2xs font-medium
                ${trial.result === 'success' ? 'bg-success-100 text-success-700' : ''}
                ${trial.result === 'failure' ? 'bg-danger-100 text-danger-700' : ''}
                ${trial.result === 'partial' ? 'bg-warning-100 text-warning-700' : ''}
                ${!trial.result ? 'bg-gray-100 text-gray-500' : ''}
              `}>
                {trialIndex + 1}
              </span>
              <span className="truncate flex-1">
                {trial.promptEntered
                  ? trial.promptEntered.slice(0, 30) + (trial.promptEntered.length > 30 ? '...' : '')
                  : 'Empty trial'}
              </span>
              {trial.durationSeconds && (
                <span className="text-gray-400">
                  {formatDurationLong(trial.durationSeconds)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function TaskNavigation() {
  const { currentSession, currentTaskIndex, setCurrentTask } = useSessionStore();

  if (!currentSession) return null;

  const completedTasks = currentSession.tasks.filter((t) => t.status === 'completed').length;

  return (
    <div className="bg-white border-b">
      {/* Progress */}
      <div className="px-3 py-2">
        <ProgressBar
          current={completedTasks}
          total={currentSession.tasks.length}
          label="Progress"
          size="sm"
        />
      </div>

      {/* Task list */}
      <div className="max-h-48 overflow-y-auto">
        {currentSession.tasks.map((task, index) => (
          <TaskNavItem
            key={task.id}
            task={task}
            isActive={index === currentTaskIndex}
            onClick={() => setCurrentTask(index)}
          />
        ))}
      </div>
    </div>
  );
}

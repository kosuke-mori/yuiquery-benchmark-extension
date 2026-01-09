import { useSessionStore } from '@/sidepanel/store';
import { TaskNavigation } from '@/sidepanel/components/layout';
import { TaskView } from './TaskView';

export function SessionPage() {
  const { currentSession } = useSessionStore();

  if (!currentSession) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">No session selected</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Task navigation */}
      <TaskNavigation />

      {/* Current task view */}
      <div className="flex-1 overflow-y-auto">
        <TaskView />
      </div>
    </div>
  );
}

import React, { useEffect } from 'react';
import { Plus, Trash2, Clock, FileText } from 'lucide-react';
import { useSessionStore, useUIStore } from '@/sidepanel/store';
import { Button } from '@/sidepanel/components/common';
import { formatDateTime } from '@/shared/utils/timing';
import { SESSION_STATUS_LABELS } from '@/shared/constants';

export function HomePage() {
  const { sessions, loadSessions, loadSession, deleteSession, isLoading } = useSessionStore();
  const { setView } = useUIStore();

  useEffect(() => {
    loadSessions();
  }, []);

  const handleOpenSession = async (id: string) => {
    await loadSession(id);
    setView('session');
  };

  const handleNewSession = () => {
    setView('setup');
  };

  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this session?')) {
      await deleteSession(id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Sessions</h2>
          <p className="text-sm text-gray-500">
            {sessions.length} session{sessions.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={handleNewSession} size="sm">
          <Plus size={16} className="mr-1" />
          New Session
        </Button>
      </div>

      {/* Session list */}
      {sessions.length === 0 ? (
        <div className="text-center py-12">
          <FileText size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-gray-900 font-medium mb-1">No sessions yet</h3>
          <p className="text-sm text-gray-500 mb-4">
            Create a new benchmark session to get started.
          </p>
          <Button onClick={handleNewSession}>
            <Plus size={16} className="mr-1" />
            Create Session
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {sessions
            .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
            .map((session) => (
              <div
                key={session.id}
                onClick={() => handleOpenSession(session.id)}
                className="
                  p-3 bg-white rounded-lg border border-gray-200
                  hover:border-primary-300 hover:shadow-sm
                  cursor-pointer transition-all
                "
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">
                      {session.participant.name || 'Unnamed Session'}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">
                      {session.participant.institution || 'No institution'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteSession(session.id, e)}
                    className="p-1 text-gray-400 hover:text-danger-500 hover:bg-danger-50 rounded"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
                  <span className={`
                    px-1.5 py-0.5 rounded
                    ${session.status === 'completed' ? 'bg-success-100 text-success-700' : ''}
                    ${session.status === 'in_progress' ? 'bg-primary-100 text-primary-700' : ''}
                    ${session.status === 'paused' ? 'bg-warning-100 text-warning-700' : ''}
                    ${session.status === 'draft' ? 'bg-gray-100 text-gray-600' : ''}
                    ${session.status === 'exported' ? 'bg-purple-100 text-purple-700' : ''}
                  `}>
                    {SESSION_STATUS_LABELS[session.status]}
                  </span>

                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    {formatDateTime(session.updatedAt)}
                  </span>

                  <span>
                    {session.tasks.filter((t) => t.status === 'completed').length}/{session.tasks.length} tasks
                  </span>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

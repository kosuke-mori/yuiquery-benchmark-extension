import { Settings, Download, Home, ChevronLeft, Pause, Play, CheckCircle, Plus } from 'lucide-react';
import { useSessionStore, useUIStore } from '@/sidepanel/store';
import { Timer } from '../common/Timer';

export function Header() {
  const {
    currentSession,
    pauseSession,
    resumeSession,
    completeSession,
    startNewSession,
  } = useSessionStore();
  const { currentView, setView, goBack, showToast } = useUIStore();

  const showBackButton = currentView !== 'home' && currentView !== 'session';
  const showTimer = currentView === 'session' || currentView === 'task';
  const isSessionPaused = currentSession?.status === 'paused';
  const isSessionCompleted = currentSession?.status === 'completed';

  const handlePauseResume = async () => {
    if (isSessionPaused) {
      await resumeSession();
      showToast('Session resumed', 'info');
    } else {
      await pauseSession();
      showToast('Session paused', 'info');
    }
  };

  const handleCompleteSession = async () => {
    if (window.confirm('Are you sure you want to complete this session? This action cannot be undone.')) {
      await completeSession();
      showToast('Session completed', 'success');
    }
  };

  const handleNewSession = () => {
    if (currentSession && !isSessionCompleted) {
      if (!window.confirm('Starting a new session will close the current one. Continue?')) {
        return;
      }
    }
    startNewSession();
    setView('setup');
  };

  return (
    <header className="bg-white border-b px-3 py-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {showBackButton ? (
            <button
              type="button"
              onClick={goBack}
              className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
            >
              <ChevronLeft size={20} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setView('home')}
              className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
            >
              <Home size={20} />
            </button>
          )}

          <div>
            <h1 className="font-semibold text-gray-900 text-sm">
              {currentSession ? 'YuiQuery Benchmark' : 'YuiQuery Benchmark'}
            </h1>
            {currentSession && (
              <div className="flex items-center gap-1">
                <p className="text-xs text-gray-500 truncate max-w-[120px]">
                  {currentSession.participant.name || 'Unnamed Session'}
                </p>
                {isSessionPaused && (
                  <span className="text-xs px-1 py-0.5 bg-warning-100 text-warning-700 rounded">
                    Paused
                  </span>
                )}
                {isSessionCompleted && (
                  <span className="text-xs px-1 py-0.5 bg-success-100 text-success-700 rounded">
                    Done
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          {showTimer && <Timer size="sm" showControls={false} />}

          {/* Session controls */}
          {currentSession && !isSessionCompleted && (
            <>
              <button
                type="button"
                onClick={handlePauseResume}
                className={`p-1.5 rounded ${
                  isSessionPaused
                    ? 'text-success-600 hover:text-success-700 hover:bg-success-50'
                    : 'text-warning-600 hover:text-warning-700 hover:bg-warning-50'
                }`}
                title={isSessionPaused ? 'Resume Session' : 'Pause Session'}
              >
                {isSessionPaused ? <Play size={18} /> : <Pause size={18} />}
              </button>

              <button
                type="button"
                onClick={handleCompleteSession}
                className="p-1.5 text-success-600 hover:text-success-700 hover:bg-success-50 rounded"
                title="Complete Session"
              >
                <CheckCircle size={18} />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handleNewSession}
            className="p-1.5 text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded"
            title="New Session"
          >
            <Plus size={18} />
          </button>

          <button
            type="button"
            onClick={() => useUIStore.getState().openModal('export')}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
            title="Export"
            disabled={!currentSession}
          >
            <Download size={18} />
          </button>

          <button
            type="button"
            onClick={() => setView('settings')}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
            title="Settings"
          >
            <Settings size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}

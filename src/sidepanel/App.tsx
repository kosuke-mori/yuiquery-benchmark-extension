import { useEffect } from 'react';
import { useUIStore, useSessionStore } from './store';
import { Header } from './components/layout';
import { Toast, Modal, Button } from './components/common';
import { HomePage, SessionSetupPage, SessionPage } from './pages';
import { exportSessionAsJson, downloadJson } from '@/shared/utils/storage';

function ExportModal() {
  const { activeModal, closeModal } = useUIStore();
  const { currentSession } = useSessionStore();

  const handleExportJson = async () => {
    if (!currentSession) return;

    const json = await exportSessionAsJson(currentSession);
    const filename = `yuiquery-benchmark-${currentSession.participant.name || 'session'}-${new Date().toISOString().split('T')[0]}.json`;
    downloadJson(json, filename);
    closeModal();
  };

  return (
    <Modal
      isOpen={activeModal === 'export'}
      onClose={closeModal}
      title="Export Session"
      footer={
        <div className="flex gap-2 justify-end">
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button onClick={handleExportJson}>
            Export JSON
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Export your benchmark session data. Choose a format:
        </p>

        <div className="space-y-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="w-full p-3 text-left border rounded-lg hover:bg-gray-50"
          >
            <p className="font-medium text-gray-900">JSON</p>
            <p className="text-sm text-gray-500">
              Full session data in JSON format. Can be imported later.
            </p>
          </button>

          <button
            type="button"
            disabled
            className="w-full p-3 text-left border rounded-lg opacity-50 cursor-not-allowed"
          >
            <p className="font-medium text-gray-900">Excel (.xlsx)</p>
            <p className="text-sm text-gray-500">
              Coming soon - Export to Excel format matching the original template.
            </p>
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function App() {
  const { currentView } = useUIStore();
  const { loadSessions, currentSession } = useSessionStore();

  useEffect(() => {
    // Load sessions on mount
    loadSessions();
  }, []);

  // Redirect to session view if there's an active session
  useEffect(() => {
    if (currentSession && currentView === 'home') {
      useUIStore.getState().setView('session');
    }
  }, [currentSession]);

  const renderPage = () => {
    switch (currentView) {
      case 'home':
        return <HomePage />;
      case 'setup':
        return <SessionSetupPage />;
      case 'session':
      case 'task':
        return <SessionPage />;
      case 'settings':
        return (
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-4">Settings</h2>
            <p className="text-gray-500">Settings page coming soon.</p>
          </div>
        );
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1 overflow-y-auto">
        {renderPage()}
      </main>
      <Toast />
      <ExportModal />
    </div>
  );
}

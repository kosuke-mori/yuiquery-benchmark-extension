import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useUIStore } from '@/sidepanel/store';

export function Toast() {
  const { toast, clearToast } = useUIStore();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle size={18} className="text-success-500" />,
    error: <XCircle size={18} className="text-danger-500" />,
    info: <Info size={18} className="text-primary-500" />,
  };

  const bgColors = {
    success: 'bg-success-50 border-success-200',
    error: 'bg-danger-50 border-danger-200',
    info: 'bg-primary-50 border-primary-200',
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50">
      <div
        className={`
          flex items-center gap-2 p-3 rounded-lg border shadow-lg
          ${bgColors[toast.type]}
        `}
      >
        {icons[toast.type]}
        <span className="flex-1 text-sm text-gray-700">{toast.message}</span>
        <button
          type="button"
          onClick={clearToast}
          className="p-1 text-gray-400 hover:text-gray-600"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

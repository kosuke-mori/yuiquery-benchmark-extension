
interface ProgressBarProps {
  current: number;
  total: number;
  label?: string;
  showCount?: boolean;
  size?: 'sm' | 'md';
}

export function ProgressBar({
  current,
  total,
  label,
  showCount = true,
  size = 'md',
}: ProgressBarProps) {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;

  const heightClasses = {
    sm: 'h-1.5',
    md: 'h-2',
  };

  return (
    <div className="space-y-1">
      {(label || showCount) && (
        <div className="flex justify-between items-center text-xs text-gray-600">
          {label && <span>{label}</span>}
          {showCount && (
            <span className="font-medium">
              {current}/{total} tasks
            </span>
          )}
        </div>
      )}
      <div className={`w-full bg-gray-200 rounded-full ${heightClasses[size]}`}>
        <div
          className={`bg-primary-600 rounded-full transition-all duration-300 ${heightClasses[size]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

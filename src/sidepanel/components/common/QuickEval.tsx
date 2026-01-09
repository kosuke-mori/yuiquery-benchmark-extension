import React from 'react';
import { Check, X, Minus } from 'lucide-react';
import { TrialResult } from '@/shared/types';

interface QuickEvalProps {
  value: TrialResult | null;
  onChange: (result: TrialResult) => void;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

export function QuickEval({
  value,
  onChange,
  size = 'md',
  disabled = false,
}: QuickEvalProps) {
  const buttons: { result: TrialResult; label: string; icon: React.ReactNode; colors: string }[] = [
    {
      result: 'success',
      label: 'Pass',
      icon: <Check />,
      colors: value === 'success'
        ? 'bg-success-500 text-white border-success-500'
        : 'bg-white text-success-600 border-success-300 hover:bg-success-50',
    },
    {
      result: 'failure',
      label: 'Fail',
      icon: <X />,
      colors: value === 'failure'
        ? 'bg-danger-500 text-white border-danger-500'
        : 'bg-white text-danger-600 border-danger-300 hover:bg-danger-50',
    },
    {
      result: 'partial',
      label: 'Partial',
      icon: <Minus />,
      colors: value === 'partial'
        ? 'bg-warning-500 text-white border-warning-500'
        : 'bg-white text-warning-600 border-warning-300 hover:bg-warning-50',
    },
  ];

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs gap-1',
    md: 'px-3 py-1.5 text-sm gap-1.5',
    lg: 'px-4 py-2 text-base gap-2',
  };

  const iconSizes = {
    sm: 12,
    md: 16,
    lg: 20,
  };

  return (
    <div className="flex gap-2">
      {buttons.map(({ result, label, icon, colors }) => (
        <button
          key={result}
          type="button"
          onClick={() => onChange(result)}
          disabled={disabled}
          className={`
            flex items-center justify-center font-medium rounded-md border
            transition-colors duration-150
            focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary-500
            disabled:opacity-50 disabled:cursor-not-allowed
            ${sizeClasses[size]}
            ${colors}
          `}
        >
          {React.cloneElement(icon as React.ReactElement, { size: iconSizes[size] })}
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}

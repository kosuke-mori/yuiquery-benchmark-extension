import { Rating as RatingType } from '@/shared/types';

interface RatingProps {
  label?: string;
  value: RatingType | null;
  onChange: (value: RatingType) => void;
  lowLabel?: string;
  highLabel?: string;
}

export function Rating({
  label,
  value,
  onChange,
  lowLabel = '1',
  highLabel = '5',
}: RatingProps) {
  const ratings: RatingType[] = [1, 2, 3, 4, 5];

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 w-16">{lowLabel}</span>
        <div className="flex gap-1">
          {ratings.map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => onChange(rating)}
              className={`
                w-8 h-8 rounded-full text-sm font-medium
                transition-colors duration-150
                focus:outline-none focus:ring-2 focus:ring-primary-500
                ${
                  value === rating
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }
              `}
            >
              {rating}
            </button>
          ))}
        </div>
        <span className="text-xs text-gray-500 w-16 text-right">{highLabel}</span>
      </div>
    </div>
  );
}

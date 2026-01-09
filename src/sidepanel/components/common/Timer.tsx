import { useEffect, useRef } from 'react';
import { Clock, Pause, Play, RotateCcw } from 'lucide-react';
import { formatDuration } from '@/shared/utils/timing';
import { useSessionStore } from '@/sidepanel/store';

interface TimerProps {
  showControls?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function Timer({ showControls = true, size = 'md' }: TimerProps) {
  const {
    isTimerRunning,
    timerStartTime,
    timerElapsedSeconds,
    startTimer,
    pauseTimer,
    resetTimer,
    updateTimerElapsed,
  } = useSessionStore();

  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isTimerRunning && timerStartTime) {
      intervalRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - timerStartTime) / 1000);
        updateTimerElapsed(timerElapsedSeconds + elapsed);
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isTimerRunning, timerStartTime]);

  const currentElapsed = isTimerRunning && timerStartTime
    ? timerElapsedSeconds + Math.floor((Date.now() - timerStartTime) / 1000)
    : timerElapsedSeconds;

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  const iconSize = {
    sm: 14,
    md: 18,
    lg: 24,
  };

  return (
    <div className="flex items-center gap-2">
      <div
        className={`
          flex items-center gap-1.5 font-mono font-semibold
          ${sizeClasses[size]}
          ${isTimerRunning ? 'text-primary-600' : 'text-gray-600'}
        `}
      >
        <Clock size={iconSize[size]} className={isTimerRunning ? 'animate-pulse' : ''} />
        <span>{formatDuration(currentElapsed)}</span>
      </div>

      {showControls && (
        <div className="flex items-center gap-1">
          {isTimerRunning ? (
            <button
              type="button"
              onClick={pauseTimer}
              className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
              title="Pause"
            >
              <Pause size={iconSize[size]} />
            </button>
          ) : (
            <button
              type="button"
              onClick={startTimer}
              className="p-1 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded"
              title="Start"
            >
              <Play size={iconSize[size]} />
            </button>
          )}
          <button
            type="button"
            onClick={resetTimer}
            className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
            title="Reset"
          >
            <RotateCcw size={iconSize[size]} />
          </button>
        </div>
      )}
    </div>
  );
}

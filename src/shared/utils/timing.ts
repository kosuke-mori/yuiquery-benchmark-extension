// Timing utilities for YuiQuery Benchmark Extension

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatDurationLong(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  if (mins === 0) {
    return `${secs} sec`;
  }
  if (secs === 0) {
    return `${mins} min`;
  }
  return `${mins} min ${secs} sec`;
}

export function calculateDuration(startTime: string, endTime: string): number {
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  return Math.floor((end - start) / 1000);
}

export function getCurrentISOTime(): string {
  return new Date().toISOString();
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateTime(isoString: string): string {
  return `${formatDate(isoString)} ${formatTime(isoString)}`;
}

export function secondsToMinutes(seconds: number): number {
  return Math.round(seconds / 60);
}

export function calculateTimeSaved(
  traditionalMinutes: number,
  actualSeconds: number
): { savedMinutes: number; percentReduction: number } {
  const actualMinutes = actualSeconds / 60;
  const savedMinutes = traditionalMinutes - actualMinutes;
  const percentReduction = traditionalMinutes > 0
    ? Math.round((savedMinutes / traditionalMinutes) * 100)
    : 0;

  return {
    savedMinutes: Math.round(savedMinutes),
    percentReduction,
  };
}

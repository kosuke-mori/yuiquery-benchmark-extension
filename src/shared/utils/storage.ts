// Chrome storage utilities for YuiQuery Benchmark Extension

import { BenchmarkSession } from '../types';

const STORAGE_KEYS = {
  SESSIONS: 'benchmark_sessions',
  ACTIVE_SESSION_ID: 'active_session_id',
  SETTINGS: 'settings',
} as const;

// Session Storage Operations

export async function getAllSessions(): Promise<BenchmarkSession[]> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.SESSIONS);
  return result[STORAGE_KEYS.SESSIONS] || [];
}

export async function getSession(id: string): Promise<BenchmarkSession | null> {
  const sessions = await getAllSessions();
  return sessions.find((s) => s.id === id) || null;
}

export async function saveSession(session: BenchmarkSession): Promise<void> {
  const sessions = await getAllSessions();
  const index = sessions.findIndex((s) => s.id === session.id);

  const updatedSession = {
    ...session,
    updatedAt: new Date().toISOString(),
  };

  if (index >= 0) {
    sessions[index] = updatedSession;
  } else {
    sessions.push(updatedSession);
  }

  await chrome.storage.local.set({ [STORAGE_KEYS.SESSIONS]: sessions });
}

export async function deleteSession(id: string): Promise<void> {
  const sessions = await getAllSessions();
  const filtered = sessions.filter((s) => s.id !== id);
  await chrome.storage.local.set({ [STORAGE_KEYS.SESSIONS]: filtered });

  // Clear active session if it was deleted
  const activeId = await getActiveSessionId();
  if (activeId === id) {
    await setActiveSessionId(null);
  }
}

// Active Session

export async function getActiveSessionId(): Promise<string | null> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.ACTIVE_SESSION_ID);
  return result[STORAGE_KEYS.ACTIVE_SESSION_ID] || null;
}

export async function setActiveSessionId(id: string | null): Promise<void> {
  if (id === null) {
    await chrome.storage.local.remove(STORAGE_KEYS.ACTIVE_SESSION_ID);
  } else {
    await chrome.storage.local.set({ [STORAGE_KEYS.ACTIVE_SESSION_ID]: id });
  }
}

export async function getActiveSession(): Promise<BenchmarkSession | null> {
  const id = await getActiveSessionId();
  if (!id) return null;
  return getSession(id);
}

// Settings

export interface AppSettings {
  autoCapture: boolean;
  theme: 'light' | 'dark' | 'system';
  defaultTemplate: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  autoCapture: true,
  theme: 'system',
  defaultTemplate: 'default',
};

export async function getSettings(): Promise<AppSettings> {
  const result = await chrome.storage.sync.get(STORAGE_KEYS.SETTINGS);
  return { ...DEFAULT_SETTINGS, ...result[STORAGE_KEYS.SETTINGS] };
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<void> {
  const current = await getSettings();
  const updated = { ...current, ...settings };
  await chrome.storage.sync.set({ [STORAGE_KEYS.SETTINGS]: updated });
}

// Export helpers

export async function exportSessionAsJson(session: BenchmarkSession): Promise<string> {
  return JSON.stringify(session, null, 2);
}

export function downloadJson(data: string, filename: string): void {
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

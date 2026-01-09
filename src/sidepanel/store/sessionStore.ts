import { create } from 'zustand';
import {
  BenchmarkSession,
  Task,
  Trial,
  Participant,
  Consent,
  Dataset,
  Comparison,
  TaskMetrics,
  TrialResult,
  Rating,
} from '@/shared/types';
import { BenchmarkTemplate, TaskTemplate } from '@/shared/types/templates';
import { generateId } from '@/shared/utils/id';
import { getCurrentISOTime, calculateDuration } from '@/shared/utils/timing';
import { SCHEMA_VERSION } from '@/shared/constants';
import {
  saveSession,
  getAllSessions,
  deleteSession as deleteStoredSession,
  getActiveSessionId,
  setActiveSessionId,
} from '@/shared/utils/storage';

interface SessionState {
  // Data
  sessions: BenchmarkSession[];
  currentSession: BenchmarkSession | null;
  currentTaskIndex: number;
  currentTrialIndex: number;

  // UI State
  isLoading: boolean;
  error: string | null;

  // Timer state
  isTimerRunning: boolean;
  timerStartTime: number | null;
  timerElapsedSeconds: number;

  // Actions - Session
  loadSessions: () => Promise<void>;
  createSession: (template: BenchmarkTemplate, participant: Partial<Participant>) => Promise<BenchmarkSession>;
  loadSession: (id: string) => Promise<void>;
  updateSession: (updates: Partial<BenchmarkSession>) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  closeSession: () => void;
  pauseSession: () => Promise<void>;
  resumeSession: () => Promise<void>;
  completeSession: () => Promise<void>;
  startNewSession: () => void;

  // Actions - Participant/Dataset
  updateParticipant: (data: Partial<Participant>) => Promise<void>;
  updateConsent: (data: Partial<Consent>) => Promise<void>;
  updateDataset: (data: Partial<Dataset>) => Promise<void>;
  updateComparison: (data: Partial<Comparison>) => Promise<void>;

  // Actions - Task
  setCurrentTask: (index: number) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  updateTaskTraditionalTool: (taskId: string, toolUsed: string, referenceResults: string) => Promise<void>;
  updateTaskAccuracy: (taskId: string, overall: 'pass' | 'fail' | null, details?: string) => Promise<void>;
  updateTaskRatings: (taskId: string, promptDifficulty: Rating | null, easeOfUse: Rating | null) => Promise<void>;
  updateTaskFeedback: (taskId: string, positive: string, improvement: string) => Promise<void>;
  completeTask: (taskId: string) => Promise<void>;
  pauseTask: (taskId: string) => Promise<void>;
  resumeTask: (taskId: string) => Promise<void>;
  clearTask: (taskId: string) => Promise<void>;
  updateTaskCustomization: (taskId: string, customName?: string, customDescription?: string) => Promise<void>;

  // Actions - Trial
  setCurrentTrial: (index: number) => void;
  addTrial: (taskId: string) => Promise<Trial>;
  updateTrial: (taskId: string, trialId: string, updates: Partial<Trial>) => Promise<void>;
  setTrialResult: (taskId: string, trialId: string, result: TrialResult) => Promise<void>;
  completeTrial: (taskId: string, trialId: string) => Promise<void>;
  deleteTrial: (taskId: string, trialId: string) => Promise<void>;

  // Actions - Timer
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  updateTimerElapsed: (seconds: number) => void;
}

function createTaskFromTemplate(template: TaskTemplate, order: number): Task {
  return {
    id: generateId(),
    templateId: template.id,
    order,
    name: template.name,
    description: template.description,
    targetTimeMinutes: template.targetTimeMinutes,
    traditionalTool: {
      toolUsed: '',
      referenceResults: '',
    },
    trials: [],
    metrics: {
      totalPrompts: 0,
      totalTimeSeconds: 0,
      traditionalTimeMinutes: 0,
      timeSavedMinutes: 0,
      percentReduction: 0,
    },
    accuracy: {
      overall: null,
      discrepancyDetails: '',
    },
    ratings: {
      promptDifficulty: null,
      easeOfUse: null,
    },
    feedback: {
      positiveAspects: '',
      areasNeedingImprovement: '',
    },
    status: 'not_started',
  };
}

function calculateTaskMetrics(task: Task): TaskMetrics {
  const totalPrompts = task.trials.length;
  const totalTimeSeconds = task.trials.reduce((sum, trial) => {
    return sum + (trial.durationSeconds || 0);
  }, 0);

  const traditionalTimeMinutes = task.metrics.traditionalTimeMinutes;
  const actualMinutes = totalTimeSeconds / 60;
  const timeSavedMinutes = Math.max(0, traditionalTimeMinutes - actualMinutes);
  const percentReduction = traditionalTimeMinutes > 0
    ? Math.round((timeSavedMinutes / traditionalTimeMinutes) * 100)
    : 0;

  return {
    totalPrompts,
    totalTimeSeconds,
    traditionalTimeMinutes,
    timeSavedMinutes: Math.round(timeSavedMinutes),
    percentReduction,
  };
}

export const useSessionStore = create<SessionState>((set, get) => ({
  // Initial state
  sessions: [],
  currentSession: null,
  currentTaskIndex: 0,
  currentTrialIndex: 0,
  isLoading: false,
  error: null,
  isTimerRunning: false,
  timerStartTime: null,
  timerElapsedSeconds: 0,

  // Load all sessions from storage
  loadSessions: async () => {
    set({ isLoading: true, error: null });
    try {
      const sessions = await getAllSessions();
      const activeId = await getActiveSessionId();

      set({ sessions, isLoading: false });

      if (activeId) {
        const activeSession = sessions.find((s) => s.id === activeId);
        if (activeSession) {
          set({ currentSession: activeSession });
        }
      }
    } catch (error) {
      set({ error: 'Failed to load sessions', isLoading: false });
    }
  },

  // Create a new session
  createSession: async (template, participant) => {
    const now = getCurrentISOTime();
    const session: BenchmarkSession = {
      id: generateId(),
      version: SCHEMA_VERSION,
      createdAt: now,
      updatedAt: now,
      status: 'draft',
      participant: {
        name: participant.name || '',
        institution: participant.institution || '',
        specialty: participant.specialty || '',
        date: participant.date || new Date().toISOString().split('T')[0],
        sessionStartTime: now,
      },
      consent: {
        publishResults: null,
        useComments: null,
      },
      dataset: {
        type: null,
        description: '',
      },
      comparison: {
        target: null,
        traditionalTool: null,
      },
      tasks: template.tasks.map((t, i) => createTaskFromTemplate(t, i)),
      templateUsed: template.id,
    };

    await saveSession(session);
    await setActiveSessionId(session.id);

    set((state) => ({
      sessions: [...state.sessions, session],
      currentSession: session,
      currentTaskIndex: 0,
      currentTrialIndex: 0,
    }));

    return session;
  },

  // Load a specific session
  loadSession: async (id) => {
    set({ isLoading: true });
    try {
      const sessions = await getAllSessions();
      const session = sessions.find((s) => s.id === id);

      if (session) {
        await setActiveSessionId(id);
        set({
          currentSession: session,
          sessions,
          currentTaskIndex: 0,
          currentTrialIndex: 0,
          isLoading: false,
        });
      } else {
        set({ error: 'Session not found', isLoading: false });
      }
    } catch (error) {
      set({ error: 'Failed to load session', isLoading: false });
    }
  },

  // Update current session
  updateSession: async (updates) => {
    const { currentSession } = get();
    if (!currentSession) return;

    const updated = { ...currentSession, ...updates, updatedAt: getCurrentISOTime() };
    await saveSession(updated);

    set((state) => ({
      currentSession: updated,
      sessions: state.sessions.map((s) => (s.id === updated.id ? updated : s)),
    }));
  },

  // Delete a session
  deleteSession: async (id) => {
    await deleteStoredSession(id);

    set((state) => ({
      sessions: state.sessions.filter((s) => s.id !== id),
      currentSession: state.currentSession?.id === id ? null : state.currentSession,
    }));
  },

  // Close current session
  closeSession: () => {
    setActiveSessionId(null);
    set({
      currentSession: null,
      currentTaskIndex: 0,
      currentTrialIndex: 0,
      isTimerRunning: false,
      timerStartTime: null,
      timerElapsedSeconds: 0,
    });
  },

  // Update participant info
  updateParticipant: async (data) => {
    const { currentSession, updateSession } = get();
    if (!currentSession) return;

    await updateSession({
      participant: { ...currentSession.participant, ...data },
    });
  },

  // Update consent
  updateConsent: async (data) => {
    const { currentSession, updateSession } = get();
    if (!currentSession) return;

    await updateSession({
      consent: { ...currentSession.consent, ...data },
    });
  },

  // Update dataset
  updateDataset: async (data) => {
    const { currentSession, updateSession } = get();
    if (!currentSession) return;

    await updateSession({
      dataset: { ...currentSession.dataset, ...data },
    });
  },

  // Update comparison
  updateComparison: async (data) => {
    const { currentSession, updateSession } = get();
    if (!currentSession) return;

    await updateSession({
      comparison: { ...currentSession.comparison, ...data },
    });
  },

  // Set current task
  setCurrentTask: (index) => {
    set({ currentTaskIndex: index, currentTrialIndex: 0 });
  },

  // Update a task
  updateTask: async (taskId, updates) => {
    const { currentSession, updateSession } = get();
    if (!currentSession) return;

    const tasks = currentSession.tasks.map((t) =>
      t.id === taskId ? { ...t, ...updates } : t
    );

    await updateSession({ tasks });
  },

  // Update task traditional tool
  updateTaskTraditionalTool: async (taskId, toolUsed, referenceResults) => {
    const { updateTask } = get();
    await updateTask(taskId, {
      traditionalTool: { toolUsed, referenceResults },
    });
  },

  // Update task accuracy
  updateTaskAccuracy: async (taskId, overall, details) => {
    const { updateTask } = get();
    await updateTask(taskId, {
      accuracy: { overall, discrepancyDetails: details },
    });
  },

  // Update task ratings
  updateTaskRatings: async (taskId, promptDifficulty, easeOfUse) => {
    const { updateTask } = get();
    await updateTask(taskId, {
      ratings: { promptDifficulty, easeOfUse },
    });
  },

  // Update task feedback
  updateTaskFeedback: async (taskId, positive, improvement) => {
    const { updateTask } = get();
    await updateTask(taskId, {
      feedback: { positiveAspects: positive, areasNeedingImprovement: improvement },
    });
  },

  // Complete a task
  completeTask: async (taskId) => {
    const { currentSession, updateSession } = get();
    if (!currentSession) return;

    const tasks = currentSession.tasks.map((t) => {
      if (t.id === taskId) {
        return {
          ...t,
          status: 'completed' as const,
          metrics: calculateTaskMetrics(t),
        };
      }
      return t;
    });

    // Check if all tasks are completed
    const allCompleted = tasks.every((t) => t.status === 'completed');
    const status = allCompleted ? 'completed' : 'in_progress';

    await updateSession({ tasks, status });
  },

  // Set current trial
  setCurrentTrial: (index) => {
    set({ currentTrialIndex: index });
  },

  // Add a new trial
  addTrial: async (taskId) => {
    const { currentSession, updateSession, resetTimer } = get();
    if (!currentSession) throw new Error('No active session');

    const task = currentSession.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error('Task not found');

    const trial: Trial = {
      id: generateId(),
      number: task.trials.length + 1,
      startTime: getCurrentISOTime(),
      promptEntered: '',
      yuiqueryOutput: '',
      result: null,
      isCompleted: false,
      intentDescription: '',
      reliabilityNotes: '',
      captureMethod: 'manual',
    };

    const tasks = currentSession.tasks.map((t) => {
      if (t.id === taskId) {
        return {
          ...t,
          trials: [...t.trials, trial],
          status: 'in_progress' as const,
        };
      }
      return t;
    });

    await updateSession({ tasks, status: 'in_progress' });

    // Reset and start timer
    resetTimer();

    // Set current trial to the new one
    const taskIndex = currentSession.tasks.findIndex((t) => t.id === taskId);
    set({
      currentTaskIndex: taskIndex,
      currentTrialIndex: tasks[taskIndex].trials.length - 1,
    });

    return trial;
  },

  // Update a trial
  updateTrial: async (taskId, trialId, updates) => {
    const { currentSession, updateSession } = get();
    if (!currentSession) return;

    const tasks = currentSession.tasks.map((task) => {
      if (task.id === taskId) {
        const trials = task.trials.map((trial) => {
          if (trial.id === trialId) {
            const updated = { ...trial, ...updates };

            // Calculate duration if endTime is set
            if (updates.endTime && trial.startTime) {
              updated.durationSeconds = calculateDuration(trial.startTime, updates.endTime);
            }

            return updated;
          }
          return trial;
        });

        return { ...task, trials };
      }
      return task;
    });

    await updateSession({ tasks });
  },

  // Set trial result
  setTrialResult: async (taskId, trialId, result) => {
    const { updateTrial, pauseTimer, timerElapsedSeconds } = get();

    // Pause timer and set end time
    pauseTimer();

    await updateTrial(taskId, trialId, {
      result,
      endTime: getCurrentISOTime(),
      durationSeconds: timerElapsedSeconds,
    });
  },

  // Delete a trial
  deleteTrial: async (taskId, trialId) => {
    const { currentSession, updateSession } = get();
    if (!currentSession) return;

    const tasks = currentSession.tasks.map((task) => {
      if (task.id === taskId) {
        const trials = task.trials
          .filter((t) => t.id !== trialId)
          .map((t, i) => ({ ...t, number: i + 1 })); // Renumber

        return { ...task, trials };
      }
      return task;
    });

    await updateSession({ tasks });

    // Adjust current trial index if needed
    set((state) => ({
      currentTrialIndex: Math.min(state.currentTrialIndex, Math.max(0, tasks[state.currentTaskIndex].trials.length - 1)),
    }));
  },

  // Timer actions
  startTimer: () => {
    set({
      isTimerRunning: true,
      timerStartTime: Date.now(),
    });
  },

  pauseTimer: () => {
    const { timerStartTime, timerElapsedSeconds } = get();
    if (timerStartTime) {
      const elapsed = Math.floor((Date.now() - timerStartTime) / 1000);
      set({
        isTimerRunning: false,
        timerStartTime: null,
        timerElapsedSeconds: timerElapsedSeconds + elapsed,
      });
    }
  },

  resetTimer: () => {
    set({
      isTimerRunning: false,
      timerStartTime: null,
      timerElapsedSeconds: 0,
    });
  },

  updateTimerElapsed: (seconds) => {
    set({ timerElapsedSeconds: seconds });
  },

  // Session control methods
  pauseSession: async () => {
    const { currentSession, updateSession, pauseTimer } = get();
    if (!currentSession) return;

    pauseTimer();
    await updateSession({ status: 'paused' });
  },

  resumeSession: async () => {
    const { currentSession, updateSession } = get();
    if (!currentSession) return;

    await updateSession({ status: 'in_progress' });
  },

  completeSession: async () => {
    const { currentSession, updateSession, pauseTimer } = get();
    if (!currentSession) return;

    pauseTimer();
    await updateSession({
      status: 'completed',
      participant: {
        ...currentSession.participant,
        sessionEndTime: getCurrentISOTime(),
      },
    });
  },

  startNewSession: () => {
    setActiveSessionId(null);
    set({
      currentSession: null,
      currentTaskIndex: 0,
      currentTrialIndex: 0,
      isTimerRunning: false,
      timerStartTime: null,
      timerElapsedSeconds: 0,
    });
  },

  // Task control methods
  pauseTask: async (taskId) => {
    const { updateTask, pauseTimer } = get();
    pauseTimer();
    await updateTask(taskId, { isPaused: true });
  },

  resumeTask: async (taskId) => {
    const { updateTask } = get();
    await updateTask(taskId, { isPaused: false });
  },

  clearTask: async (taskId) => {
    const { currentSession, updateSession, resetTimer } = get();
    if (!currentSession) return;

    const tasks = currentSession.tasks.map((task) => {
      if (task.id === taskId) {
        return {
          ...task,
          trials: [],
          status: 'not_started' as const,
          isPaused: false,
          metrics: {
            totalPrompts: 0,
            totalTimeSeconds: 0,
            traditionalTimeMinutes: task.metrics.traditionalTimeMinutes,
            timeSavedMinutes: 0,
            percentReduction: 0,
          },
          accuracy: { overall: null, discrepancyDetails: '' },
          ratings: { promptDifficulty: null, easeOfUse: null },
          feedback: { positiveAspects: '', areasNeedingImprovement: '' },
        };
      }
      return task;
    });

    resetTimer();
    await updateSession({ tasks });
    set({ currentTrialIndex: 0 });
  },

  updateTaskCustomization: async (taskId, customName, customDescription) => {
    const { updateTask } = get();
    await updateTask(taskId, { customName, customDescription });
  },

  // Complete a trial
  completeTrial: async (taskId, trialId) => {
    const { updateTrial, pauseTimer, timerElapsedSeconds } = get();

    pauseTimer();
    await updateTrial(taskId, trialId, {
      isCompleted: true,
      endTime: getCurrentISOTime(),
      durationSeconds: timerElapsedSeconds,
    });
  },
}));

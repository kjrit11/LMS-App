import { createContext, useState, useCallback, useRef, useEffect } from 'react';
import type { ReactNode } from 'react';
import type {
  CCMActiveSession, CCMTimeEntry, CCMMonthlyRollup,
  CCMActivityType, CCMModality,
} from '@/types';
import { CCM_TIME_ENTRIES, CCM_MONTHLY_ROLLUPS, recomputeRollup } from '@/config/ccmData';

/* ═══════════════════════════════════════════════════════════════
   CONTEXT VALUE INTERFACE
   ═══════════════════════════════════════════════════════════════ */
export interface CCMTimerContextValue {
  /** Currently running/paused session, or null */
  activeSession: CCMActiveSession | null;
  /** Live elapsed seconds (ticks every second) */
  elapsedSeconds: number;
  /** All time entries (historical + new) */
  entries: CCMTimeEntry[];
  /** Monthly rollups per member */
  rollups: CCMMonthlyRollup[];
  /** Whether the stop modal should be showing */
  showStopModal: boolean;

  startTimer: (memberId: string, memberName: string, mrn: string, activityType: CCMActivityType) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  /** Opens the stop modal */
  stopTimer: () => void;
  /** Save the entry and close modal */
  saveEntry: (activityType: CCMActivityType, modality: CCMModality, note: string) => void;
  /** Discard without saving */
  discardTimer: () => void;
  /** Change activity type while timer is running */
  changeActivity: (activityType: CCMActivityType) => void;
  /** Close stop modal without discarding (go back to timer) */
  cancelStop: () => void;
}

export const CCMTimerContext = createContext<CCMTimerContextValue | null>(null);

/* ═══════════════════════════════════════════════════════════════
   PROVIDER
   ═══════════════════════════════════════════════════════════════ */
export function CCMTimerProvider({ children }: { children: ReactNode }) {
  const [activeSession, setActiveSession] = useState<CCMActiveSession | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [entries, setEntries] = useState<CCMTimeEntry[]>(CCM_TIME_ENTRIES);
  const [rollups, setRollups] = useState<CCMMonthlyRollup[]>(CCM_MONTHLY_ROLLUPS);
  const [showStopModal, setShowStopModal] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* ── Tick interval ── */
  const computeElapsed = useCallback(() => {
    setActiveSession(session => {
      if (!session) return null;
      const now = Date.now();
      if (session.paused) {
        setElapsedSeconds(Math.floor(session.accumulatedMs / 1000));
      } else {
        const running = now - (session.pausedAt ?? session.startedAt);
        setElapsedSeconds(Math.floor((session.accumulatedMs + running) / 1000));
      }
      return session; // don't mutate
    });
  }, []);

  useEffect(() => {
    if (activeSession && !activeSession.paused) {
      intervalRef.current = setInterval(computeElapsed, 1000);
      computeElapsed(); // immediate tick
    } else if (activeSession?.paused) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      computeElapsed(); // show paused time
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setElapsedSeconds(0);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [activeSession?.paused, activeSession?.startedAt, computeElapsed]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Start ── */
  const startTimer = useCallback((memberId: string, memberName: string, mrn: string, activityType: CCMActivityType) => {
    if (activeSession) return; // single timer enforced
    const session: CCMActiveSession = {
      memberId, memberName, mrn,
      program: 'CCM',
      activityType,
      startedAt: Date.now(),
      pausedAt: null,
      accumulatedMs: 0,
      paused: false,
    };
    setActiveSession(session);
    setShowStopModal(false);
  }, [activeSession]);

  /* ── Pause ── */
  const pauseTimer = useCallback(() => {
    setActiveSession(prev => {
      if (!prev || prev.paused) return prev;
      const now = Date.now();
      const elapsed = now - prev.startedAt;
      return { ...prev, paused: true, pausedAt: now, accumulatedMs: prev.accumulatedMs + elapsed };
    });
  }, []);

  /* ── Resume ── */
  const resumeTimer = useCallback(() => {
    setActiveSession(prev => {
      if (!prev || !prev.paused) return prev;
      return { ...prev, paused: false, startedAt: Date.now(), pausedAt: null };
    });
  }, []);

  /* ── Stop (open modal) ── */
  const stopTimer = useCallback(() => {
    // Pause first so timer freezes
    setActiveSession(prev => {
      if (!prev) return prev;
      if (!prev.paused) {
        const now = Date.now();
        const elapsed = now - prev.startedAt;
        return { ...prev, paused: true, pausedAt: now, accumulatedMs: prev.accumulatedMs + elapsed };
      }
      return prev;
    });
    setShowStopModal(true);
  }, []);

  /* ── Save entry ── */
  const saveEntry = useCallback((activityType: CCMActivityType, modality: CCMModality, note: string) => {
    if (!activeSession) return;

    const durationMs = activeSession.accumulatedMs;
    const durationMinutes = Math.round(durationMs / 60000 * 10) / 10; // 1 decimal
    const now = new Date();
    const startDate = new Date(now.getTime() - durationMs);

    const entry: CCMTimeEntry = {
      id: `ccm-entry-live-${Date.now()}`,
      memberId: activeSession.memberId,
      memberName: activeSession.memberName,
      userId: 'D. Reyes',
      startTime: startDate.toISOString(),
      endTime: now.toISOString(),
      durationMinutes,
      activityType,
      modality,
      note,
      month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
      program: 'CCM',
    };

    const newEntries = [...entries, entry];
    setEntries(newEntries);

    // Recompute rollup for this member
    const newRollup = recomputeRollup(activeSession.memberId, newEntries);
    setRollups(prev => {
      const idx = prev.findIndex(r => r.memberId === activeSession.memberId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = newRollup;
        return copy;
      }
      return [...prev, newRollup];
    });

    // Clear session
    setActiveSession(null);
    setShowStopModal(false);
    setElapsedSeconds(0);
  }, [activeSession, entries]);

  /* ── Discard ── */
  const discardTimer = useCallback(() => {
    setActiveSession(null);
    setShowStopModal(false);
    setElapsedSeconds(0);
  }, []);

  /* ── Change activity ── */
  const changeActivity = useCallback((activityType: CCMActivityType) => {
    setActiveSession(prev => prev ? { ...prev, activityType } : null);
  }, []);

  /* ── Cancel stop (back to timer) ── */
  const cancelStop = useCallback(() => {
    setShowStopModal(false);
    // Resume the timer
    setActiveSession(prev => {
      if (!prev) return prev;
      return { ...prev, paused: false, startedAt: Date.now(), pausedAt: null };
    });
  }, []);

  const value: CCMTimerContextValue = {
    activeSession, elapsedSeconds, entries, rollups, showStopModal,
    startTimer, pauseTimer, resumeTimer, stopTimer,
    saveEntry, discardTimer, changeActivity, cancelStop,
  };

  return (
    <CCMTimerContext.Provider value={value}>
      {children}
    </CCMTimerContext.Provider>
  );
}

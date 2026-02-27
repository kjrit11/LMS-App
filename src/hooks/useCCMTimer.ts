import { useContext } from 'react';
import { CCMTimerContext } from '@/context/CCMTimerContext';
import type { CCMTimerContextValue } from '@/context/CCMTimerContext';

export function useCCMTimer(): CCMTimerContextValue {
  const ctx = useContext(CCMTimerContext);
  if (!ctx) throw new Error('useCCMTimer must be used within a CCMTimerProvider');
  return ctx;
}

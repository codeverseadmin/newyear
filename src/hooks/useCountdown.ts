import { useEffect, useState } from 'react';

// 1 January 2027, 12:00 AM IST (UTC+05:30)
export const NEW_YEAR_2027_IST_MS = Date.parse('2027-01-01T00:00:00+05:30');

export interface CountdownSnapshot {
  remainingMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isReached: boolean;
}

export function calculateCountdown(
  nowMs: number,
  targetMs: number = NEW_YEAR_2027_IST_MS,
): CountdownSnapshot {
  const remainingMs = Math.max(0, targetMs - nowMs);

  if (remainingMs === 0) {
    return {
      remainingMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isReached: true,
    };
  }

  // Ceil to avoid showing 00s during the final sub-second before midnight.
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    remainingMs,
    days,
    hours,
    minutes,
    seconds,
    isReached: false,
  };
}

export function hasMidnightPassed(
  nowMs: number = Date.now(),
  targetMs: number = NEW_YEAR_2027_IST_MS,
): boolean {
  return nowMs >= targetMs;
}

export function useCountdown(targetMs: number = NEW_YEAR_2027_IST_MS): CountdownSnapshot {
  const [snapshot, setSnapshot] = useState<CountdownSnapshot>(() =>
    calculateCountdown(Date.now(), targetMs),
  );

  useEffect(() => {
    let timeoutId: number | undefined;

    const tick = () => {
      const next = calculateCountdown(Date.now(), targetMs);
      setSnapshot(next);

      if (!next.isReached) {
        const subSecond = next.remainingMs % 1000;
        // Align right after the next real-clock second boundary to prevent drift.
        const delay = (subSecond === 0 ? 1000 : subSecond) + 15;
        timeoutId = window.setTimeout(tick, delay);
      }
    };

    const handleResume = () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      tick();
    };

    tick();

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);
    window.addEventListener('pageshow', handleResume);

    return () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', handleResume);
      window.removeEventListener('pageshow', handleResume);
    };
  }, [targetMs]);

  return snapshot;
}

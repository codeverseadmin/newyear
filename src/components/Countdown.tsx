import { useEffect, useRef } from 'react';
import { OPENING_CONTENT } from '../data/journeyContent';
import type { CountdownSnapshot } from '../hooks/useCountdown';
import { CrescentMoon } from './CrescentMoon';

interface CountdownProps {
  snapshot: CountdownSnapshot;
  isExiting: boolean;
  onTickSound?: (isImminent: boolean) => void;
  /** TEMPORARY TESTING CONTROL: Optional callback to preview post-countdown flow. */
  onSkipCountdown?: () => void;
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function Countdown({
  snapshot,
  isExiting,
  onTickSound,
  onSkipCountdown,
}: CountdownProps) {
  const isFinalTenSeconds =
    snapshot.days === 0 &&
    snapshot.hours === 0 &&
    snapshot.minutes === 0 &&
    snapshot.seconds <= 10 &&
    !snapshot.isReached;

  const lastTickSecondRef = useRef<number | null>(null);

  useEffect(() => {
    if (snapshot.isReached || isExiting) return;
    if (lastTickSecondRef.current === null) {
      lastTickSecondRef.current = snapshot.seconds;
      return;
    }
    if (lastTickSecondRef.current !== snapshot.seconds) {
      lastTickSecondRef.current = snapshot.seconds;
      onTickSound?.(isFinalTenSeconds);
    }
  }, [snapshot.seconds, snapshot.isReached, isExiting, isFinalTenSeconds, onTickSound]);

  const units =
    snapshot.days > 0
      ? [
          { value: padTwo(snapshot.days), label: snapshot.days === 1 ? 'day' : 'days' },
          { value: padTwo(snapshot.hours), label: snapshot.hours === 1 ? 'hour' : 'hours' },
          { value: padTwo(snapshot.minutes), label: snapshot.minutes === 1 ? 'minute' : 'minutes' },
          { value: padTwo(snapshot.seconds), label: snapshot.seconds === 1 ? 'second' : 'seconds' },
        ]
      : [
          { value: padTwo(snapshot.hours), label: snapshot.hours === 1 ? 'hour' : 'hours' },
          { value: padTwo(snapshot.minutes), label: snapshot.minutes === 1 ? 'minute' : 'minutes' },
          { value: padTwo(snapshot.seconds), label: snapshot.seconds === 1 ? 'second' : 'seconds' },
        ];

  return (
    <section
      className={`scene scene-countdown${isExiting ? ' is-exiting' : ''}`}
      aria-label="Countdown to 2027"
    >
      <div className="countdown-inner">
        <div className="countdown-moon-wrap">
          <CrescentMoon size={64} className="moon-float" />
        </div>

        <p className="countdown-eyebrow">{OPENING_CONTENT.countdownEyebrow}</p>

        <h1 className="countdown-heading">
          {OPENING_CONTENT.countdownHeading}
        </h1>

        <div
          className={`countdown-grid${isFinalTenSeconds ? ' is-imminent' : ''}`}
          role="timer"
          aria-live="off"
          aria-label="Time remaining until 1 January 2027, 12:00 AM IST"
        >
          {units.map((unit, index) => (
            <div key={unit.label.replace(/s$/, '')} className="countdown-unit-wrap">
              {index > 0 && <span className="countdown-divider" aria-hidden="true" />}
              <div className="countdown-unit">
                <span className="countdown-value">{unit.value}</span>
                <span className="countdown-label">{unit.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* TEMPORARY TESTING CONTROL — keep during local Milestone development */}
        {onSkipCountdown && !snapshot.isReached && (
          <button
            type="button"
            className="skip-countdown-button"
            onClick={onSkipCountdown}
          >
            Skip countdown
          </button>
        )}
      </div>
    </section>
  );
}

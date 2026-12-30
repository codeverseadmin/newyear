import { useEffect, useState } from 'react';
import { OPENING_CONTENT } from '../data/journeyContent';
import { Fireworks } from './Fireworks';

interface MidnightTransitionProps {
  replayKey: number;
  reducedMotion: boolean;
  onContinue: () => void;
}

export function MidnightTransition({
  replayKey,
  reducedMotion,
  onContinue,
}: MidnightTransitionProps) {
  const [stage, setStage] = useState<number>(() => (reducedMotion ? 3 : 0));

  useEffect(() => {
    if (reducedMotion) {
      setStage(3);
      return;
    }

    setStage(0);
    const t1 = window.setTimeout(() => setStage(1), 520);
    const t2 = window.setTimeout(() => setStage(2), 1800);
    const t3 = window.setTimeout(() => setStage(3), 3500);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [replayKey, reducedMotion]);

  return (
    <section className="scene scene-midnight" aria-label="Chapter I: The Beginning — 2027">
      <div className="midnight-glow" aria-hidden="true" />

      {reducedMotion ? (
        <div className="midnight-static-constellation" aria-hidden="true">
          <span className="constellation-glint glint-1" />
          <span className="constellation-glint glint-2" />
          <span className="constellation-glint glint-3" />
        </div>
      ) : (
        <Fireworks active={true} triggerKey={replayKey} reducedMotion={reducedMotion} />
      )}

      <div className="midnight-content">
        <h1 className={`midnight-year${stage >= 1 ? ' is-visible' : ''}`}>
          {OPENING_CONTENT.midnightYear}
        </h1>
        <p className={`midnight-line${stage >= 2 ? ' is-visible' : ''}`}>
          {OPENING_CONTENT.midnightLine}
        </p>

        <div className={`midnight-cue-wrap${stage >= 3 ? ' is-visible' : ''}`}>
          <button
            type="button"
            className="midnight-continue-btn"
            onClick={onContinue}
          >
            <span>{OPENING_CONTENT.midnightContinueLabel}</span>
            <span className="midnight-arrow-next" aria-hidden="true">
              →
            </span>
          </button>
          <p className="midnight-touch-note">
            Touch anywhere in the sky to send up a spark.
          </p>
        </div>
      </div>
    </section>
  );
}

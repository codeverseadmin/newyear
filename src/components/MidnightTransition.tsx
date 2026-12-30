import { useEffect, useState } from 'react';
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
    <section className="scene scene-midnight" aria-label="Midnight 2027">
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
        <h1 className={`midnight-year${stage >= 1 ? ' is-visible' : ''}`}>2027</h1>
        <p className={`midnight-line${stage >= 2 ? ' is-visible' : ''}`}>
          And just like that, another chapter begins...
        </p>

        <div className={`midnight-cue-wrap${stage >= 3 ? ' is-visible' : ''}`}>
          <button
            type="button"
            className="midnight-continue-btn"
            onClick={onContinue}
          >
            <span>Read your letter</span>
            <span className="midnight-arrow" aria-hidden="true">
              ↓
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

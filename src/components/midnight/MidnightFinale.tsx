import { useEffect, useRef, useState } from 'react';
import { MIDNIGHT_FINALE_CONTENT } from '../../data/midnightContent';

interface MidnightFinaleProps {
  reducedMotion: boolean;
  onDarkenChange: (dark: boolean) => void;
  onTriggerFinale: () => void;
  onReplay: () => void;
  onExit: () => void;
}

type WishStage = 'ready' | 'darkening' | 'star-bloom' | 'celebrating' | 'settled';

export function MidnightFinale({
  reducedMotion,
  onDarkenChange,
  onTriggerFinale,
  onReplay,
  onExit,
}: MidnightFinaleProps) {
  const [stage, setStage] = useState<WishStage>('ready');
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
      onDarkenChange(false);
    };
  }, [onDarkenChange]);

  const handleWishActivate = () => {
    if (stage !== 'ready') return;
    clearTimers();

    if (reducedMotion) {
      setStage('celebrating');
      onTriggerFinale();
      const tDone = window.setTimeout(() => {
        onDarkenChange(false);
        setStage('settled');
      }, 950);
      timersRef.current.push(tDone);
      return;
    }

    setStage('darkening');
    onDarkenChange(true);

    const tStar = window.setTimeout(() => {
      setStage('star-bloom');
    }, 680);

    const tCelebrate = window.setTimeout(() => {
      setStage('celebrating');
      onTriggerFinale();
    }, 1850);

    const tSettle = window.setTimeout(() => {
      onDarkenChange(false);
      setStage('settled');
    }, 5350);

    timersRef.current.push(tStar, tCelebrate, tSettle);
  };

  return (
    <section
      className={`midnight-section midnight-finale-section is-${stage}`}
      aria-label="One Last Wish"
    >
      {stage === 'ready' && (
        <div className="finale-wish-trigger">
          <button
            type="button"
            className="one-last-wish-btn"
            onClick={handleWishActivate}
          >
            <span>{MIDNIGHT_FINALE_CONTENT.triggerLabel}</span>
          </button>
          <p className="midnight-finale-hint">
            {MIDNIGHT_FINALE_CONTENT.triggerHint}
          </p>
        </div>
      )}

      {(stage === 'darkening' || stage === 'star-bloom' || stage === 'celebrating') && (
        <div className="finale-golden-seed-stage" aria-live="polite">
          <div className={`golden-seed-star is-${stage}`} aria-hidden="true">
            <span className="golden-seed-corona" />
            <svg width="26" height="26" viewBox="0 0 24 24" className="golden-seed-glyph">
              <path
                d="M12 1 Q13 10.7 23 12 Q13 13.3 12 23 Q11 13.3 1 12 Q11 10.7 12 1 Z"
                fill="#F4F0E8"
              />
            </svg>
          </div>
        </div>
      )}

      {stage === 'settled' && (
        <div className="midnight-settled-closing">
          <h2 className="midnight-final-headline">
            {MIDNIGHT_FINALE_CONTENT.headline}
          </h2>
          <p className="midnight-final-quote">{MIDNIGHT_FINALE_CONTENT.quote}</p>
          <p className="midnight-final-wish">{MIDNIGHT_FINALE_CONTENT.wishLine}</p>
          <p className="midnight-final-warmth">
            {MIDNIGHT_FINALE_CONTENT.closingWarmth}
          </p>
          <p className="midnight-final-signature">
            {MIDNIGHT_FINALE_CONTENT.signature}
          </p>

          <div className="midnight-final-actions">
            <button
              type="button"
              className="midnight-ghost-btn"
              onClick={onReplay}
            >
              {MIDNIGHT_FINALE_CONTENT.replayChapterLabel}
            </button>
            <button
              type="button"
              className="midnight-subtle-link"
              onClick={onExit}
            >
              {MIDNIGHT_FINALE_CONTENT.returnUniverseLabel}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

import { useEffect, useState } from 'react';
import { FINAL_CHAPTER_CONTENT } from '../data/journeyContent';
import { CrescentMoon } from './CrescentMoon';
import { SecretStar } from './SecretStar';

interface FinalSceneProps {
  replayKey: number;
  reducedMotion: boolean;
  onPrev: () => void;
  onReplay: () => void;
}

export function FinalScene({
  replayKey,
  reducedMotion,
  onPrev,
  onReplay,
}: FinalSceneProps) {
  const [step, setStep] = useState<number>(() => (reducedMotion ? 6 : 0));

  useEffect(() => {
    if (reducedMotion) {
      setStep(6);
      return;
    }

    setStep(0);
    const timers = [
      window.setTimeout(() => setStep(1), 160),
      window.setTimeout(() => setStep(2), 950),
      window.setTimeout(() => setStep(3), 1850),
      window.setTimeout(() => setStep(4), 2750),
      window.setTimeout(() => setStep(5), 3400),
      window.setTimeout(() => setStep(6), 4050),
    ];

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [reducedMotion, replayKey]);

  return (
    <section
      className="scene scene-final chapter-stage"
      aria-label="Chapter IV: A New Chapter"
    >
      <SecretStar align="right" className="secret-final-v2" />

      <div className="final-inner">
        <div className={`final-moon-wrap${step >= 1 ? ' is-visible' : ''}`}>
          <CrescentMoon size={52} className="moon-float" />
        </div>

        <p className={`final-lead${step >= 1 ? ' is-visible' : ''}`}>
          {FINAL_CHAPTER_CONTENT.lead}
        </p>

        <h1 className={`final-statement${step >= 2 ? ' is-visible' : ''}`}>
          {FINAL_CHAPTER_CONTENT.headline}
        </h1>

        {FINAL_CHAPTER_CONTENT.bodyLines.map((line, index) => (
          <p
            key={index}
            className={`final-body-line${step >= 3 ? ' is-visible' : ''}`}
          >
            {line}
          </p>
        ))}

        <p className={`final-wish${step >= 4 ? ' is-visible' : ''}`}>
          {FINAL_CHAPTER_CONTENT.closingWish}
        </p>

        <p className={`final-signature${step >= 5 ? ' is-visible' : ''}`}>
          {FINAL_CHAPTER_CONTENT.signature}
        </p>

        <p className={`final-touch-hint${step >= 6 ? ' is-visible' : ''}`}>
          {FINAL_CHAPTER_CONTENT.touchHint}
        </p>

        <div className={`final-actions-row${step >= 6 ? ' is-visible' : ''}`}>
          <button type="button" className="chapter-link-btn" onClick={onPrev}>
            <span aria-hidden="true">←</span>
            <span>Little Things</span>
          </button>

          <button
            type="button"
            className="replay-button"
            onClick={onReplay}
          >
            <span>{FINAL_CHAPTER_CONTENT.replayLabel}</span>
            <span aria-hidden="true">↺</span>
          </button>
        </div>
      </div>
    </section>
  );
}

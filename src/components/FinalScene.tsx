import { useEffect, useRef, useState } from 'react';
import { SecretStar } from './SecretStar';

interface FinalSceneProps {
  replayKey: number;
  reducedMotion: boolean;
  onReplay: () => void;
}

export function FinalScene({ replayKey, reducedMotion, onReplay }: FinalSceneProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [entered, setEntered] = useState<boolean>(() => reducedMotion);
  const [step, setStep] = useState<number>(() => (reducedMotion ? 6 : 0));

  useEffect(() => {
    if (reducedMotion) {
      setEntered(true);
      setStep(6);
      return;
    }

    setEntered(false);
    setStep(0);

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setEntered(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.24 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, replayKey]);

  useEffect(() => {
    if (reducedMotion || !entered) return;

    const timers = [
      window.setTimeout(() => setStep(1), 150),
      window.setTimeout(() => setStep(2), 1150),
      window.setTimeout(() => setStep(3), 2750),
      window.setTimeout(() => setStep(4), 4050),
      window.setTimeout(() => setStep(5), 4750),
      window.setTimeout(() => setStep(6), 5400),
    ];

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [entered, reducedMotion, replayKey]);

  return (
    <section
      ref={sectionRef}
      className="scene scene-final"
      aria-label="Closing thought"
    >
      <SecretStar align="right" className="secret-final" />

      <div className="final-inner">
        <p className={`final-lead${step >= 1 ? ' is-visible' : ''}`}>
          One last thing...
        </p>

        <p className={`final-statement${step >= 2 ? ' is-visible' : ''}`}>
          Some people are simply a beautiful part of the story.
        </p>

        <p className={`final-warmth${step >= 3 ? ' is-visible' : ''}`}>
          I&apos;m glad you&apos;re part of mine.
        </p>

        <p className={`final-wish${step >= 4 ? ' is-visible' : ''}`}>
          Happy New Year, Hey you. ✨
        </p>

        <p className={`final-signature${step >= 5 ? ' is-visible' : ''}`}>
          — Aritya
        </p>

        <div className={`final-actions${step >= 6 ? ' is-visible' : ''}`}>
          <button
            type="button"
            className="replay-button"
            onClick={onReplay}
          >
            <span>Replay this moment</span>
            <span aria-hidden="true">↺</span>
          </button>
        </div>
      </div>
    </section>
  );
}

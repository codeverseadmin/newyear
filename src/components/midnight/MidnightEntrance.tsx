import { useEffect, useState } from 'react';
import { MIDNIGHT_ENTRANCE_CONTENT } from '../../data/midnightContent';

interface MidnightEntranceProps {
  reducedMotion: boolean;
  onContinue: () => void;
}

const ORBITING_PARTICLES = [
  { delay: '0s', duration: '11s', radius: '72px', size: '3px', gold: true },
  { delay: '-2.2s', duration: '14s', radius: '88px', size: '2px', gold: false },
  { delay: '-5.4s', duration: '12.5s', radius: '66px', size: '2.5px', gold: true },
  { delay: '-7.8s', duration: '16s', radius: '98px', size: '2px', gold: false },
  { delay: '-3.6s', duration: '13.5s', radius: '79px', size: '2.8px', gold: true },
  { delay: '-9.1s', duration: '15s', radius: '92px', size: '2px', gold: false },
];

export function MidnightEntrance({
  reducedMotion,
  onContinue,
}: MidnightEntranceProps) {
  const [stage, setStage] = useState<number>(() => (reducedMotion ? 3 : 0));

  useEffect(() => {
    if (reducedMotion) {
      setStage(3);
      return;
    }

    const t1 = window.setTimeout(() => setStage(1), 450);
    const t2 = window.setTimeout(() => setStage(2), 1450);
    const t3 = window.setTimeout(() => setStage(3), 2450);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [reducedMotion]);

  return (
    <section
      className={`midnight-entrance${stage >= 1 ? ' is-drawn' : ''}`}
      aria-label="The Midnight Chapter Entrance"
    >
      <div className="eclipse-stage" aria-hidden="true">
        <div className="eclipse-corona" />
        <div className="eclipse-core" />
        <div className="eclipse-rim" />
        {!reducedMotion &&
          ORBITING_PARTICLES.map((dot, idx) => (
            <span
              key={idx}
              className={`eclipse-orbit-dot${dot.gold ? ' is-gold' : ''}`}
              style={
                {
                  '--orbit-radius': dot.radius,
                  '--orbit-duration': dot.duration,
                  '--orbit-delay': dot.delay,
                  '--dot-size': dot.size,
                } as React.CSSProperties
              }
            />
          ))}
      </div>

      <p className={`entrance-statement${stage >= 1 ? ' is-visible' : ''}`}>
        {MIDNIGHT_ENTRANCE_CONTENT.statement}
      </p>

      <h1 className={`entrance-subtext${stage >= 2 ? ' is-visible' : ''}`}>
        {MIDNIGHT_ENTRANCE_CONTENT.subtext}
      </h1>

      <div className={`entrance-cta-wrap${stage >= 3 ? ' is-visible' : ''}`}>
        <button
          type="button"
          className="midnight-ghost-btn"
          onClick={onContinue}
        >
          <span>{MIDNIGHT_ENTRANCE_CONTENT.continueLabel}</span>
          <span aria-hidden="true">↓</span>
        </button>
      </div>
    </section>
  );
}

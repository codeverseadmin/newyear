import { useEffect, useRef, useState } from 'react';
import { CONSTELLATION_PUZZLE_CONTENT } from '../../data/midnightContent';

interface ConstellationPuzzleProps {
  reducedMotion: boolean;
  onStepSound?: (step: number, valid: boolean) => void;
  onCompleted?: () => void;
}

export function ConstellationPuzzle({
  reducedMotion,
  onStepSound,
  onCompleted,
}: ConstellationPuzzleProps) {
  const [litCount, setLitCount] = useState(0);
  const [wrongStarId, setWrongStarId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const wrongTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (wrongTimerRef.current !== null) {
        window.clearTimeout(wrongTimerRef.current);
      }
    };
  }, []);

  const stars = CONSTELLATION_PUZZLE_CONTENT.stars;
  const isComplete = litCount === stars.length;

  const handleStarClick = (orderIndex: number, starId: string) => {
    if (isComplete || orderIndex < litCount) return;

    if (orderIndex === litCount) {
      const nextCount = litCount + 1;
      setLitCount(nextCount);
      setWrongStarId(null);
      setShowHint(false);
      onStepSound?.(orderIndex, true);
      if (nextCount === stars.length) {
        onCompleted?.();
      }
      return;
    }

    setWrongStarId(starId);
    setShowHint(true);
    onStepSound?.(orderIndex, false);
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
    }
    wrongTimerRef.current = window.setTimeout(() => {
      setWrongStarId((prev) => (prev === starId ? null : prev));
      wrongTimerRef.current = null;
    }, 520);
  };

  const handleReset = () => {
    setLitCount(0);
    setWrongStarId(null);
    setShowHint(false);
  };

  return (
    <section
      className="midnight-section puzzle-section"
      aria-label="Constellation Puzzle"
    >
      <p className="midnight-eyebrow">{CONSTELLATION_PUZZLE_CONTENT.eyebrow}</p>
      <h2 className="midnight-section-title">{CONSTELLATION_PUZZLE_CONTENT.title}</h2>
      <p className="midnight-section-subtitle">
        {CONSTELLATION_PUZZLE_CONTENT.instruction}
      </p>

      <div
        className={`puzzle-chart${isComplete ? ' is-complete' : ''}${
          reducedMotion ? ' is-reduced' : ''
        }`}
      >
        <svg viewBox="0 0 320 240" className="puzzle-svg" aria-hidden="true">
          {CONSTELLATION_PUZZLE_CONTENT.ambientDots.map((dot, idx) => (
            <circle
              key={idx}
              cx={dot.x}
              cy={dot.y}
              r={dot.r}
              fill="rgba(199, 203, 212, 0.36)"
            />
          ))}

          {/* Connected lines revealed sequentially as stars awaken */}
          {stars.slice(0, -1).map((star, idx) => {
            const next = stars[idx + 1];
            const lineLit = litCount >= idx + 2;
            const length = Math.hypot(next.x - star.x, next.y - star.y);
            return (
              <line
                key={`${star.id}-${next.id}`}
                x1={star.x}
                y1={star.y}
                x2={next.x}
                y2={next.y}
                stroke={isComplete ? '#D8B46A' : 'rgba(216, 180, 106, 0.78)'}
                strokeWidth={isComplete ? 1.5 : 1.15}
                strokeDasharray={length}
                strokeDashoffset={lineLit ? 0 : length}
                className="puzzle-line"
              />
            );
          })}

          {/* Visual star glyphs aligned cleanly under native interactive button hit targets */}
          {stars.map((star) => {
            const isLit = star.orderIndex < litCount;
            const isNext = star.orderIndex === litCount && !isComplete;
            return (
              <g key={star.id}>
                {isNext && !reducedMotion && (
                  <circle
                    cx={star.x}
                    cy={star.y}
                    r={13}
                    fill="none"
                    stroke="rgba(216, 180, 106, 0.45)"
                    strokeWidth="0.9"
                    className="puzzle-calling-ring"
                  />
                )}
                {isLit && (
                  <circle
                    cx={star.x}
                    cy={star.y}
                    r={14}
                    fill="rgba(216, 180, 106, 0.16)"
                  />
                )}
                <circle
                  cx={star.x}
                  cy={star.y}
                  r={isLit ? star.radius + 1.1 : star.radius}
                  fill={isLit ? '#D8B46A' : isNext ? '#F4F0E8' : '#898995'}
                />
              </g>
            );
          })}
        </svg>

        {/* Accessible 44x44+ interactive hit targets matching SVG star positions */}
        {stars.map((star) => {
          const isLit = star.orderIndex < litCount;
          const isWrong = wrongStarId === star.id;
          return (
            <button
              key={star.id}
              type="button"
              className={`puzzle-star-hitbox${isLit ? ' is-lit' : ''}${
                isWrong ? ' is-wrong' : ''
              }`}
              style={{
                left: `${(star.x / 320) * 100}%`,
                top: `${(star.y / 240) * 100}%`,
              }}
              aria-label={`${star.label}${isLit ? ' (awakened)' : ''}`}
              aria-pressed={isLit}
              onClick={() => handleStarClick(star.orderIndex, star.id)}
            />
          );
        })}
      </div>

      <div className="puzzle-status-row" aria-live="polite">
        <div className="puzzle-progress-dots" aria-label={`${litCount} of 5 stars awakened`}>
          {stars.map((star) => (
            <span
              key={star.id}
              className={`puzzle-dot${star.orderIndex < litCount ? ' is-lit' : ''}`}
            />
          ))}
        </div>

        {showHint && !isComplete && (
          <p className="puzzle-feedback">{CONSTELLATION_PUZZLE_CONTENT.wrongHint}</p>
        )}

        {litCount > 0 && !isComplete && (
          <button
            type="button"
            className="midnight-subtle-link"
            onClick={handleReset}
          >
            {CONSTELLATION_PUZZLE_CONTENT.resetLabel}
          </button>
        )}
      </div>

      {isComplete && (
        <div className="puzzle-completion is-visible" role="status">
          <p className="puzzle-completion-text">
            {CONSTELLATION_PUZZLE_CONTENT.completionMessage}
          </p>
        </div>
      )}
    </section>
  );
}

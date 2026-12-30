import { useState } from 'react';
import { OPENING_CONTENT } from '../data/journeyContent';

interface SecretStarProps {
  className?: string;
  align?: 'left' | 'right';
}

export function SecretStar({ className = '', align = 'left' }: SecretStarProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className={`secret-star-anchor is-${align} ${className}`}>
      <button
        type="button"
        className={`secret-star-btn${revealed ? ' is-open' : ''}`}
        aria-expanded={revealed}
        aria-label="A quiet star"
        onClick={() => setRevealed((prev) => !prev)}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="secret-star-glyph"
        >
          <path
            d="M12 2 Q12.9 10.7 22 12 Q12.9 13.3 12 22 Q11.1 13.3 2 12 Q11.1 10.7 12 2 Z"
            fill="currentColor"
          />
        </svg>
      </button>

      <div
        className={`secret-star-whisper${revealed ? ' is-visible' : ''}`}
        role="status"
        aria-live="polite"
      >
        <span>{OPENING_CONTENT.secretStarWhisper}</span>
      </div>
    </div>
  );
}

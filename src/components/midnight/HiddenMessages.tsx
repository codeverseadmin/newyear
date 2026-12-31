import { useState } from 'react';
import { HIDDEN_MESSAGES_CONTENT } from '../../data/midnightContent';

interface HiddenMessagesProps {
  onStarDiscover?: (index: number) => void;
}

const CONSTELLATION_CONNECTIONS: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 3],
  [2, 4],
  [3, 4],
];

export function HiddenMessages({ onStarDiscover }: HiddenMessagesProps) {
  const [discoveredIds, setDiscoveredIds] = useState<Set<string>>(() => new Set());
  const [activeId, setActiveId] = useState<string | null>(null);

  const stars = HIDDEN_MESSAGES_CONTENT.stars;
  const allFound = discoveredIds.size === stars.length;
  const activeStar = stars.find((s) => s.id === activeId) ?? null;

  const handleSelectStar = (starId: string, index: number) => {
    setActiveId(starId);
    setDiscoveredIds((prev) => {
      const next = new Set(prev);
      const isNew = !next.has(starId);
      next.add(starId);
      if (isNew) {
        onStarDiscover?.(index);
      }
      return next;
    });
  };

  return (
    <section
      className="midnight-section messages-section"
      aria-label="Five Hidden Messages"
    >
      <p className="midnight-eyebrow">{HIDDEN_MESSAGES_CONTENT.eyebrow}</p>
      <h2 className="midnight-section-title">{HIDDEN_MESSAGES_CONTENT.title}</h2>
      <p className="midnight-section-subtitle">
        {HIDDEN_MESSAGES_CONTENT.subtitle}
      </p>

      <div
        className={`messages-constellation-field${allFound ? ' is-all-found' : ''}`}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="messages-svg" aria-hidden="true">
          {CONSTELLATION_CONNECTIONS.map(([aIdx, bIdx]) => {
            const a = stars[aIdx];
            const b = stars[bIdx];
            const edgeLit =
              allFound || (discoveredIds.has(a.id) && discoveredIds.has(b.id));
            return (
              <line
                key={`${a.id}-${b.id}`}
                x1={a.xPct}
                y1={a.yPct}
                x2={b.xPct}
                y2={b.yPct}
                className={`messages-edge${edgeLit ? ' is-lit' : ''}`}
              />
            );
          })}
        </svg>

        {stars.map((star, idx) => {
          const isDiscovered = discoveredIds.has(star.id);
          const isActive = activeId === star.id;
          return (
            <button
              key={star.id}
              type="button"
              className={`hidden-star-node${isDiscovered ? ' is-discovered' : ''}${
                isActive ? ' is-active' : ''
              }`}
              style={{ left: `${star.xPct}%`, top: `${star.yPct}%` }}
              aria-label={`${star.indexTag}: ${star.title}${
                isDiscovered ? ' (discovered)' : ''
              }`}
              aria-pressed={isActive}
              onClick={() => handleSelectStar(star.id, idx)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 2 Q13 10.6 22 12 Q13 13.4 12 22 Q11 13.4 2 12 Q11 10.6 12 2 Z"
                  fill="currentColor"
                />
              </svg>
              <span className="hidden-star-num" aria-hidden="true">
                0{idx + 1}
              </span>
            </button>
          );
        })}
      </div>

      <p className="messages-counter" aria-live="polite">
        {allFound
          ? HIDDEN_MESSAGES_CONTENT.allLitNote
          : `${discoveredIds.size} of ${stars.length} stars touched`}
      </p>

      <div className="message-reveal-slot" aria-live="polite">
        {activeStar ? (
          <article
            key={activeStar.id}
            className={`hidden-message-card variant-${activeStar.revealVariant}`}
          >
            <p className="hidden-message-meta">
              <span>{activeStar.indexTag}</span>
              <span aria-hidden="true">—</span>
              <span>{activeStar.title}</span>
            </p>
            <p className="hidden-message-body">{activeStar.message}</p>
          </article>
        ) : (
          <div className="hidden-message-empty">
            <p>Select any of the five stars above to uncover what it keeps.</p>
          </div>
        )}
      </div>
    </section>
  );
}

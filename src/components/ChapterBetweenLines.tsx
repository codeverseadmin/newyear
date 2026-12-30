import { useEffect, useRef, useState } from 'react';
import { POEM_CONTENT, type PoemStanza } from '../data/journeyContent';

interface ChapterBetweenLinesProps {
  replayKey: number;
  reducedMotion: boolean;
  constellationLit: boolean;
  onToggleConstellation: () => void;
  onPrev: () => void;
  onNext: () => void;
}

interface StanzaBlockProps {
  stanza: PoemStanza;
  index: number;
  reducedMotion: boolean;
  replayKey: number;
}

function StanzaBlock({
  stanza,
  index,
  reducedMotion,
  replayKey,
}: StanzaBlockProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(() => reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }

    setVisible(false);
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -3% 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, replayKey]);

  return (
    <div
      ref={ref}
      className={`poem-stanza${visible ? ' is-visible' : ''}`}
      style={
        reducedMotion || index >= 2
          ? undefined
          : { transitionDelay: `${index * 110}ms` }
      }
    >
      {stanza.lines.map((line, lineIdx) => (
        <p key={lineIdx} className="poem-line">
          {line}
        </p>
      ))}
    </div>
  );
}

export function ChapterBetweenLines({
  replayKey,
  reducedMotion,
  constellationLit,
  onToggleConstellation,
  onPrev,
  onNext,
}: ChapterBetweenLinesProps) {
  return (
    <section
      className="chapter-stage chapter-poetry"
      aria-label="Chapter II: Between the Lines"
    >
      <div className="poetry-backdrop" aria-hidden="true" />

      <div className="poetry-container">
        <header className="chapter-header">
          <p className="chapter-eyebrow">{POEM_CONTENT.chapterLabel}</p>
          <h1 className="chapter-title">{POEM_CONTENT.title}</h1>
          {POEM_CONTENT.prelude && (
            <p className="chapter-prelude">{POEM_CONTENT.prelude}</p>
          )}
          <div className="celestial-divider">
            <span className="celestial-line" aria-hidden="true" />
            <button
              type="button"
              className={`celestial-constellation-btn${constellationLit ? ' is-lit' : ''}`}
              aria-pressed={constellationLit}
              aria-label="Illuminate hidden constellations"
              onClick={onToggleConstellation}
            >
              ✦
            </button>
            <span className="celestial-line" aria-hidden="true" />
          </div>
          <p
            className={`constellation-whisper${constellationLit ? ' is-visible' : ''}`}
            role="status"
            aria-live="polite"
          >
            {POEM_CONTENT.satisfiedConstellationNote}
          </p>
        </header>

        <div className="poem-body">
          {POEM_CONTENT.stanzas.map((stanza, index) => (
            <StanzaBlock
              key={stanza.id}
              stanza={stanza}
              index={index}
              reducedMotion={reducedMotion}
              replayKey={replayKey}
            />
          ))}
        </div>

        <div className="poem-end-mark" aria-hidden="true">
          <span className="celestial-line" />
          <span className="celestial-glyph">✦</span>
          <span className="celestial-line" />
        </div>

        <p className="chapter-whisper">{POEM_CONTENT.closingNote}</p>

        <div className="chapter-actions">
          <button type="button" className="chapter-link-btn" onClick={onPrev}>
            <span aria-hidden="true">←</span>
            <span>The Beginning</span>
          </button>

          <button
            type="button"
            className="chapter-primary-btn"
            onClick={onNext}
          >
            <span>Little Things</span>
            <span className="chapter-btn-arrow" aria-hidden="true">
              →
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

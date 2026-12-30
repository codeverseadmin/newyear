import { useEffect, useRef, useState } from 'react';
import { POEM_CONTENT, type PoemStanza } from '../data/journeyContent';

interface ChapterBetweenLinesProps {
  replayKey: number;
  reducedMotion: boolean;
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
      { threshold: 0.12, rootMargin: '0px 0px -4% 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, replayKey]);

  return (
    <div
      ref={ref}
      className={`poem-stanza${visible ? ' is-visible' : ''}`}
      style={
        reducedMotion
          ? undefined
          : { transitionDelay: `${Math.min(index * 90, 220)}ms` }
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
          <p className="chapter-prelude">{POEM_CONTENT.prelude}</p>
          <div className="celestial-divider" aria-hidden="true">
            <span className="celestial-line" />
            <span className="celestial-glyph">✦</span>
            <span className="celestial-line" />
          </div>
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

import { useEffect, useRef, useState } from 'react';
import {
  LITTLE_THINGS_HEADER,
  PHOTO_STORIES,
  type PhotoStoryEntry,
} from '../data/journeyContent';

interface ChapterLittleThingsProps {
  replayKey: number;
  reducedMotion: boolean;
  onPrev: () => void;
  onNext: () => void;
}

interface PhotoPlateProps {
  entry: PhotoStoryEntry;
  reducedMotion: boolean;
  replayKey: number;
}

function PhotoPlate({ entry, reducedMotion, replayKey }: PhotoPlateProps) {
  const ref = useRef<HTMLElement | null>(null);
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
        for (const item of entries) {
          if (item.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -5% 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, replayKey]);

  return (
    <article
      ref={ref}
      className={`story-plate layout-${entry.layout}${visible ? ' is-visible' : ''}`}
    >
      <figure className="story-figure">
        <div
          className="story-frame"
          style={{ aspectRatio: entry.aspectRatio }}
        >
          {entry.src ? (
            <img
              src={entry.src}
              alt={entry.alt}
              loading="lazy"
              className="story-image"
            />
          ) : (
            <div className="story-placeholder" aria-label={entry.alt}>
              <div className="story-placeholder-inner">
                <span className="story-placeholder-star" aria-hidden="true">
                  ✦
                </span>
                <span className="story-placeholder-plate">Plate {entry.plate}</span>
                <span className="story-placeholder-meta">
                  {entry.placeholderNote}
                </span>
              </div>
            </div>
          )}
        </div>

        {entry.caption && (
          <figcaption className="story-caption">{entry.caption}</figcaption>
        )}
      </figure>

      <div className="story-text">
        <p className="story-plate-index">Plate {entry.plate}</p>
        <h2 className="story-heading">{entry.heading}</h2>
        <p className="story-description">{entry.description}</p>
      </div>
    </article>
  );
}

export function ChapterLittleThings({
  replayKey,
  reducedMotion,
  onPrev,
  onNext,
}: ChapterLittleThingsProps) {
  return (
    <section
      className="chapter-stage chapter-stories"
      aria-label="Chapter III: Little Things"
    >
      <div className="stories-paper">
        <header className="chapter-header is-light">
          <p className="chapter-eyebrow">{LITTLE_THINGS_HEADER.chapterLabel}</p>
          <h1 className="chapter-title">{LITTLE_THINGS_HEADER.title}</h1>
          <p className="chapter-prelude">{LITTLE_THINGS_HEADER.subtitle}</p>
          <div className="celestial-divider is-light" aria-hidden="true">
            <span className="celestial-line" />
            <span className="celestial-glyph">✦</span>
            <span className="celestial-line" />
          </div>
        </header>

        <div className="stories-flow">
          {PHOTO_STORIES.map((entry) => (
            <PhotoPlate
              key={entry.id}
              entry={entry}
              reducedMotion={reducedMotion}
              replayKey={replayKey}
            />
          ))}
        </div>

        <div className="chapter-actions is-light">
          <button type="button" className="chapter-link-btn" onClick={onPrev}>
            <span aria-hidden="true">←</span>
            <span>Between the Lines</span>
          </button>

          <button
            type="button"
            className="chapter-primary-btn is-light"
            onClick={onNext}
          >
            <span>A New Chapter</span>
            <span className="chapter-btn-arrow" aria-hidden="true">
              →
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

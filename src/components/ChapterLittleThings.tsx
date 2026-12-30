import { useEffect, useRef, useState } from 'react';
import {
  CHAPTER_THREE_CLOSING,
  LITTLE_THINGS_HEADER,
  NOTICED_QUALITIES_CONTENT,
  PHOTO_STORIES,
  UNFINISHED_ALBUM_CONTENT,
  type NoticedQuality,
  type PhotoStoryEntry,
} from '../data/journeyContent';

interface ChapterLittleThingsProps {
  replayKey: number;
  reducedMotion: boolean;
  onPrev: () => void;
  onNext: () => void;
}

function useScrollReveal<T extends HTMLElement>(
  reducedMotion: boolean,
  replayKey: number,
  threshold = 0.08,
) {
  const ref = useRef<T | null>(null);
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
      { threshold, rootMargin: '0px 0px -4% 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, replayKey, threshold]);

  return { ref, visible };
}

interface PhotoPlateProps {
  entry: PhotoStoryEntry;
  reducedMotion: boolean;
  replayKey: number;
}

function PhotoPlate({ entry, reducedMotion, replayKey }: PhotoPlateProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>(
    reducedMotion,
    replayKey,
    entry.layout === 'feature-centerpiece' ? 0.06 : 0.1,
  );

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
              decoding="async"
              className="story-image"
            />
          ) : (
            <div className="story-placeholder" aria-label={entry.alt}>
              <div className="story-placeholder-inner">
                <span className="story-placeholder-star" aria-hidden="true">
                  ✦
                </span>
                <span className="story-placeholder-plate">Plate {entry.plate}</span>
                {entry.placeholderNote && (
                  <span className="story-placeholder-meta">
                    {entry.placeholderNote}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {entry.caption && (
          <figcaption className="story-caption">{entry.caption}</figcaption>
        )}
      </figure>

      <div className="story-text">
        <div className="story-meta-row">
          <span className="story-plate-index">Memory {entry.plate}</span>
          {entry.dateLabel && (
            <>
              <span className="story-meta-dot" aria-hidden="true">
                ·
              </span>
              <time className="story-date">{entry.dateLabel}</time>
            </>
          )}
        </div>

        <h2 className="story-heading">{entry.heading}</h2>

        <div className="story-paragraphs">
          {entry.paragraphs.map((line, idx) => (
            <p key={idx} className="story-description">
              {line}
            </p>
          ))}
        </div>
      </div>
    </article>
  );
}

interface QualityBlockProps {
  quality: NoticedQuality;
  index: number;
  reducedMotion: boolean;
  replayKey: number;
}

function QualityBlock({
  quality,
  index,
  reducedMotion,
  replayKey,
}: QualityBlockProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>(
    reducedMotion,
    replayKey,
    0.1,
  );

  return (
    <article
      ref={ref}
      className={`noticed-card treatment-${quality.treatment}${
        visible ? ' is-visible' : ''
      }`}
      style={
        reducedMotion
          ? undefined
          : { transitionDelay: `${Math.min(index * 90, 180)}ms` }
      }
    >
      <p className="noticed-index">{quality.indexLabel}</p>
      <h3 className="noticed-heading">{quality.title}</h3>
      <div className="noticed-paragraphs">
        {quality.paragraphs.map((text, idx) => (
          <p key={idx} className="noticed-copy">
            {text}
          </p>
        ))}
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
  const albumReveal = useScrollReveal<HTMLElement>(reducedMotion, replayKey, 0.08);
  const noticedHeaderReveal = useScrollReveal<HTMLElement>(
    reducedMotion,
    replayKey,
    0.1,
  );
  const noticedClosingReveal = useScrollReveal<HTMLDivElement>(
    reducedMotion,
    replayKey,
    0.12,
  );
  const chapterClosingReveal = useScrollReveal<HTMLDivElement>(
    reducedMotion,
    replayKey,
    0.12,
  );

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

        {/* Section 3: An Unfinished Album — A Little Wish for 2027 */}
        <section
          ref={albumReveal.ref}
          className={`album-section${albumReveal.visible ? ' is-visible' : ''}`}
          aria-labelledby="unfinished-album-heading"
        >
          <div className="celestial-divider is-light" aria-hidden="true">
            <span className="celestial-line" />
            <span className="celestial-glyph">✦</span>
            <span className="celestial-line" />
          </div>

          <p className="album-eyebrow">{UNFINISHED_ALBUM_CONTENT.eyebrow}</p>
          <h2 id="unfinished-album-heading" className="album-heading">
            {UNFINISHED_ALBUM_CONTENT.heading}
          </h2>

          <div className="album-frames-cluster" aria-hidden="true">
            {UNFINISHED_ALBUM_CONTENT.futureFrames.map((slot, idx) => (
              <div
                key={slot.id}
                className={`album-empty-frame frame-slot-${idx + 1}`}
              >
                <div className="album-empty-frame-inner">
                  <span className="album-slot-num">{slot.label}</span>
                  <span className="album-slot-plus">+</span>
                  <span className="album-slot-caption">{slot.caption}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="album-copy">
            {UNFINISHED_ALBUM_CONTENT.leadParagraphs.map((p, idx) => (
              <p key={idx} className="album-paragraph">
                {p}
              </p>
            ))}

            <p className="album-paragraph">
              {UNFINISHED_ALBUM_CONTENT.emphasisPrefix}
              <em className="album-emphasis">
                {UNFINISHED_ALBUM_CONTENT.emphasisHighlight}
              </em>
            </p>

            {UNFINISHED_ALBUM_CONTENT.bodyParagraphs.map((p, idx) => (
              <p key={idx} className="album-paragraph">
                {p}
              </p>
            ))}
          </div>
        </section>

        {/* Section 4: The Little Things I Notice */}
        <section
          className="noticed-section"
          aria-labelledby="noticed-section-heading"
        >
          <header
            ref={noticedHeaderReveal.ref}
            className={`noticed-header${
              noticedHeaderReveal.visible ? ' is-visible' : ''
            }`}
          >
            <div className="celestial-divider is-light" aria-hidden="true">
              <span className="celestial-line" />
              <span className="celestial-glyph">✦</span>
              <span className="celestial-line" />
            </div>
            <p className="noticed-eyebrow">{NOTICED_QUALITIES_CONTENT.eyebrow}</p>
            <h2 id="noticed-section-heading" className="noticed-title">
              {NOTICED_QUALITIES_CONTENT.title}
            </h2>
          </header>

          <div className="noticed-list">
            {NOTICED_QUALITIES_CONTENT.qualities.map((quality, idx) => (
              <QualityBlock
                key={quality.id}
                quality={quality}
                index={idx}
                reducedMotion={reducedMotion}
                replayKey={replayKey}
              />
            ))}
          </div>

          <div
            ref={noticedClosingReveal.ref}
            className={`noticed-closing${
              noticedClosingReveal.visible ? ' is-visible' : ''
            }`}
          >
            {NOTICED_QUALITIES_CONTENT.closingLines.map((line, idx) => (
              <p key={idx} className="noticed-closing-line">
                {line}
              </p>
            ))}
          </div>
        </section>

        {/* Section 8: Transition into Chapter IV */}
        <div
          ref={chapterClosingReveal.ref}
          className={`stories-outro${
            chapterClosingReveal.visible ? ' is-visible' : ''
          }`}
        >
          <div className="celestial-divider is-light" aria-hidden="true">
            <span className="celestial-line" />
            <span className="celestial-glyph">✦</span>
            <span className="celestial-line" />
          </div>

          <div className="stories-outro-lines">
            {CHAPTER_THREE_CLOSING.lines.map((line, idx) => (
              <p key={idx} className="stories-outro-line">
                {line}
              </p>
            ))}
          </div>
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

import { useEffect, useRef, useState } from 'react';
import { MIDNIGHT_LETTER_CONTENT } from '../../data/midnightContent';

interface MidnightLetterProps {
  reducedMotion: boolean;
  onEnterView?: () => void;
}

export function MidnightLetter({
  reducedMotion,
  onEnterView,
}: MidnightLetterProps) {
  const [revealed, setRevealed] = useState<Set<number>>(() =>
    reducedMotion
      ? new Set(MIDNIGHT_LETTER_CONTENT.paragraphs.map((_, idx) => idx))
      : new Set(),
  );
  const [signatureVisible, setSignatureVisible] = useState(reducedMotion);

  const sectionRef = useRef<HTMLElement | null>(null);
  const enteredRef = useRef(false);
  const paraRefs = useRef<Array<HTMLParagraphElement | null>>([]);
  const sigRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !enteredRef.current) {
          enteredRef.current = true;
          onEnterView?.();
          obs.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    obs.observe(section);
    return () => obs.disconnect();
  }, [onEnterView]);

  useEffect(() => {
    if (reducedMotion) {
      setRevealed(
        new Set(MIDNIGHT_LETTER_CONTENT.paragraphs.map((_, idx) => idx)),
      );
      setSignatureVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          if (el.dataset.role === 'sig') {
            setSignatureVisible(true);
            observer.unobserve(el);
            continue;
          }
          const idx = Number(el.dataset.index);
          if (!Number.isNaN(idx)) {
            setRevealed((prev) => {
              if (prev.has(idx)) return prev;
              const next = new Set(prev);
              next.add(idx);
              return next;
            });
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -4% 0px' },
    );

    paraRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });
    if (sigRef.current) observer.observe(sigRef.current);

    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="midnight-section midnight-letter-section"
      aria-label="Final Secret Letter"
    >
      <header className="midnight-letter-header">
        <p className="midnight-eyebrow">{MIDNIGHT_LETTER_CONTENT.eyebrow}</p>
        <h2 className="midnight-section-title">{MIDNIGHT_LETTER_CONTENT.title}</h2>
      </header>

      <article className="midnight-stationery">
        <p className="midnight-letter-salutation">
          {MIDNIGHT_LETTER_CONTENT.salutation}
        </p>

        <div className="midnight-letter-paragraphs">
          {MIDNIGHT_LETTER_CONTENT.paragraphs.map((paragraph, idx) => (
            <p
              key={idx}
              ref={(el) => {
                paraRefs.current[idx] = el;
              }}
              data-index={idx}
              className={`midnight-letter-para${
                reducedMotion || revealed.has(idx) ? ' is-visible' : ''
              }`}
            >
              {paragraph}
            </p>
          ))}
        </div>

        <p
          ref={sigRef}
          data-role="sig"
          className={`midnight-letter-signature${
            reducedMotion || signatureVisible ? ' is-visible' : ''
          }`}
        >
          {MIDNIGHT_LETTER_CONTENT.signature}
        </p>
      </article>
    </section>
  );
}

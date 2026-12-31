import { useEffect, useRef, useState } from 'react';
import { FINAL_CHAPTER_CONTENT } from '../data/journeyContent';
import { CrescentMoon } from './CrescentMoon';
import { SecretStar } from './SecretStar';

interface FinalSceneProps {
  reducedMotion: boolean;
  allChaptersVisited: boolean;
  initialSettled: boolean;
  finaleTapSignal: number;
  onFinaleAwaitingChange: (awaiting: boolean) => void;
  onSettledChange: (settled: boolean) => void;
  onReplayCelebration: () => void;
  onSecretAppear?: () => void;
  onSecretDiscover?: () => void;
  onOpenMidnightSecret?: () => void;
  onPrev: () => void;
}

type FinalePhase = 'ready' | 'celebrating' | 'settled';

export function FinalScene({
  reducedMotion,
  allChaptersVisited,
  initialSettled,
  finaleTapSignal,
  onFinaleAwaitingChange,
  onSettledChange,
  onReplayCelebration,
  onSecretAppear,
  onSecretDiscover,
  onOpenMidnightSecret,
  onPrev,
}: FinalSceneProps) {
  const [headerRevealed, setHeaderRevealed] = useState(reducedMotion);
  const [paperRevealed, setPaperRevealed] = useState(reducedMotion);
  const [revealedParagraphs, setRevealedParagraphs] = useState<Set<number>>(() =>
    reducedMotion
      ? new Set(FINAL_CHAPTER_CONTENT.paragraphs.map((_, idx) => idx))
      : new Set(),
  );
  const [signatureRevealed, setSignatureRevealed] = useState(reducedMotion);
  const [finalePromptVisible, setFinalePromptVisible] = useState(
    reducedMotion || initialSettled,
  );
  const [finaleInView, setFinaleInView] = useState(false);
  const [finalePhase, setFinalePhase] = useState<FinalePhase>(() =>
    initialSettled ? 'settled' : 'ready',
  );

  const paragraphRefs = useRef<Array<HTMLParagraphElement | null>>([]);
  const signatureRef = useRef<HTMLDivElement | null>(null);
  const finaleStageRef = useRef<HTMLDivElement | null>(null);
  const lastHandledTapRef = useRef(finaleTapSignal);
  const settleTimerRef = useRef<number | null>(null);

  // Graceful opening sequence: header -> subtitle -> ivory letter surface
  useEffect(() => {
    if (reducedMotion) {
      setHeaderRevealed(true);
      setPaperRevealed(true);
      setSignatureRevealed(true);
      setFinalePromptVisible(true);
      return;
    }

    const headerTimer = window.setTimeout(() => setHeaderRevealed(true), 50);
    const paperTimer = window.setTimeout(() => setPaperRevealed(true), 240);

    return () => {
      window.clearTimeout(headerTimer);
      window.clearTimeout(paperTimer);
    };
  }, [reducedMotion]);

  // Paragraph-level and closing scroll reveals
  useEffect(() => {
    if (reducedMotion) {
      setRevealedParagraphs(
        new Set(FINAL_CHAPTER_CONTENT.paragraphs.map((_, idx) => idx)),
      );
      setSignatureRevealed(true);
      setFinalePromptVisible(true);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          const role = el.dataset.revealRole;

          if (role === 'paragraph' && entry.isIntersecting) {
            const idx = Number(el.dataset.paraIndex);
            if (!Number.isNaN(idx)) {
              setRevealedParagraphs((prev) => {
                if (prev.has(idx)) return prev;
                const next = new Set(prev);
                next.add(idx);
                return next;
              });
              observer.unobserve(el);
            }
          } else if (role === 'signature' && entry.isIntersecting) {
            setSignatureRevealed(true);
            observer.unobserve(el);
          } else if (role === 'finale') {
            setFinaleInView(entry.isIntersecting);
            if (entry.isIntersecting) {
              setFinalePromptVisible(true);
            }
          }
        }
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -5% 0px',
      },
    );

    paragraphRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });
    if (signatureRef.current) observer.observe(signatureRef.current);
    if (finaleStageRef.current) observer.observe(finaleStageRef.current);

    return () => {
      observer.disconnect();
    };
  }, [reducedMotion]);

  // Report whether the closing "Touch anywhere." prompt is actively awaiting a tap
  useEffect(() => {
    const awaiting = finalePhase === 'ready' && finaleInView;
    onFinaleAwaitingChange(awaiting);
  }, [finalePhase, finaleInView, onFinaleAwaitingChange]);

  useEffect(() => {
    onSettledChange(finalePhase === 'settled');
  }, [finalePhase, onSettledChange]);

  useEffect(() => {
    return () => {
      onFinaleAwaitingChange(false);
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, [onFinaleAwaitingChange]);

  const scheduleSettle = () => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }
    const settleDelay = reducedMotion ? 900 : 3200;
    settleTimerRef.current = window.setTimeout(() => {
      setFinalePhase('settled');
      settleTimerRef.current = null;
    }, settleDelay);
  };

  // Transition into grand fireworks celebration when user taps on "Touch anywhere."
  useEffect(() => {
    if (finaleTapSignal === lastHandledTapRef.current) return;
    lastHandledTapRef.current = finaleTapSignal;
    setFinalePhase('celebrating');
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }
    const settleDelay = reducedMotion ? 900 : 3200;
    settleTimerRef.current = window.setTimeout(() => {
      setFinalePhase('settled');
      settleTimerRef.current = null;
    }, settleDelay);
  }, [finaleTapSignal, reducedMotion]);

  const handleReplayCelebrationClick = () => {
    setFinalePhase('celebrating');
    onReplayCelebration();
    scheduleSettle();
  };

  return (
    <section
      className="scene scene-final chapter-four"
      aria-label="Chapter IV — A New Chapter"
    >
      <header
        className={`ch4-header ${headerRevealed ? 'is-visible' : ''}`}
      >
        <p className="chapter-eyebrow">{FINAL_CHAPTER_CONTENT.chapterLabel}</p>
        <h1 className={`chapter-title ch4-title ${headerRevealed ? 'is-visible' : ''}`}>
          {FINAL_CHAPTER_CONTENT.title}
        </h1>
        <p className={`ch4-subtitle ${headerRevealed ? 'is-visible' : ''}`}>
          {FINAL_CHAPTER_CONTENT.subtitle}
        </p>
        <div
          className={`celestial-divider ch4-divider ${headerRevealed ? 'is-visible' : ''}`}
          aria-hidden="true"
        >
          <span className="celestial-line" />
          <span className="celestial-glyph">✦</span>
          <span className="celestial-line" />
        </div>
      </header>

      <article
        className={`ch4-letter-paper ${paperRevealed ? 'is-visible' : ''}`}
        aria-label="Personal New Year letter"
      >
        <p className="ch4-salutation">{FINAL_CHAPTER_CONTENT.salutation}</p>

        <div className="ch4-letter-body">
          {FINAL_CHAPTER_CONTENT.paragraphs.map((paragraph, idx) => {
            const isRevealed = reducedMotion || revealedParagraphs.has(idx);
            const initialStaggerMs =
              !reducedMotion && idx < 4 ? idx * 70 : 0;

            return (
              <p
                key={idx}
                ref={(el) => {
                  paragraphRefs.current[idx] = el;
                }}
                data-reveal-role="paragraph"
                data-para-index={idx}
                className={`ch4-paragraph ${isRevealed ? 'is-visible' : ''}`}
                style={
                  initialStaggerMs > 0
                    ? { transitionDelay: `${initialStaggerMs}ms` }
                    : undefined
                }
              >
                {paragraph}
              </p>
            );
          })}
        </div>

        <footer
          ref={signatureRef}
          data-reveal-role="signature"
          className={`ch4-signature-block ${signatureRevealed ? 'is-visible' : ''}`}
        >
          <span className="ch4-signature-rule" aria-hidden="true" />
          <p className="ch4-warm-signoff">{FINAL_CHAPTER_CONTENT.warmSignOff}</p>
          <p className="ch4-signature-name">{FINAL_CHAPTER_CONTENT.signature}</p>
        </footer>
      </article>

      <div
        ref={finaleStageRef}
        data-reveal-role="finale"
        className={`ch4-finale-stage is-${finalePhase}`}
      >
        {finalePhase === 'ready' && (
          <div
            className={`ch4-touch-cue ${finalePromptVisible ? 'is-visible' : ''}`}
          >
            <p className="ch4-finale-lead">{FINAL_CHAPTER_CONTENT.finaleLead}</p>
            <p className="ch4-finale-prompt">
              {FINAL_CHAPTER_CONTENT.finalePrompt}
            </p>
          </div>
        )}

        {finalePhase === 'celebrating' && (
          <div
            className="ch4-celebrating-space"
            aria-live="polite"
            aria-label="Celebration in progress"
          >
            <span className="ch4-sky-glint" aria-hidden="true" />
          </div>
        )}

        {finalePhase === 'settled' && (
          <div className="ch4-closing-settled is-visible">
            <div className="ch4-settled-moon-wrap" aria-hidden="true">
              <CrescentMoon size={36} className="ch4-settled-moon" />
            </div>

            <h2 className="ch4-closing-headline">
              {FINAL_CHAPTER_CONTENT.closingHeadline}
            </h2>

            <p className="ch4-closing-signature">
              {FINAL_CHAPTER_CONTENT.signature}
            </p>

            {allChaptersVisited && (
              <p className="ch4-completion-note">
                {FINAL_CHAPTER_CONTENT.completionNote}
              </p>
            )}

            <div className="final-actions-row ch4-actions-row">
              <button
                type="button"
                className="chapter-link-btn"
                onClick={onPrev}
              >
                <span aria-hidden="true">←</span>
                <span>Little Things</span>
              </button>

              <button
                type="button"
                className="replay-button"
                onClick={handleReplayCelebrationClick}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                <span>{FINAL_CHAPTER_CONTENT.replayLabel}</span>
              </button>
            </div>

            <SecretStar
              reducedMotion={reducedMotion}
              onAppear={onSecretAppear}
              onDiscover={onSecretDiscover}
              onEnterMidnight={onOpenMidnightSecret}
            />
          </div>
        )}
      </div>
    </section>
  );
}

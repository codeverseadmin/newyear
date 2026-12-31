import { useEffect, useRef, useState } from 'react';
import { SECRET_STAR_INVITATION } from '../data/midnightContent';

interface SecretStarProps {
  className?: string;
  align?: 'left' | 'right';
  onDiscover?: () => void;
  onEnterMidnight?: () => void;
}

const CURIOSITY_SESSION_KEY = 'alu:secret-curiosity-seen';
const PROXIMITY_SHOW_PX = 115;
const PROXIMITY_HIDE_PX = 155;

function prefersReducedMotionNow(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function readSeenCuriosity(): boolean {
  try {
    return window.sessionStorage.getItem(CURIOSITY_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeenCuriosity() {
  try {
    window.sessionStorage.setItem(CURIOSITY_SESSION_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

export function SecretStar({
  className = '',
  align = 'left',
  onDiscover,
  onEnterMidnight,
}: SecretStarProps) {
  const [hintVisible, setHintVisible] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const anchorRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const autoHideTimerRef = useRef<number | null>(null);
  const isInteractingRef = useRef(false);

  const clearTimers = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (autoHideTimerRef.current !== null) {
      window.clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }
  };

  // Show the playful invitation gently once per session without nagging
  useEffect(() => {
    if (readSeenCuriosity()) return;

    const reduced = prefersReducedMotionNow();
    const delayMs = reduced ? 450 : 1900;

    const showTimer = window.setTimeout(() => {
      if (align === 'right' && window.scrollY > 140) return;
      markSeenCuriosity();
      setHintVisible(true);

      autoHideTimerRef.current = window.setTimeout(() => {
        if (!isInteractingRef.current) {
          setHintVisible(false);
        }
      }, 9500);
    }, delayMs);

    return () => {
      window.clearTimeout(showTimer);
      clearTimers();
    };
  }, [align]);

  // Subtle pointer proximity detection on mouse devices ("when she comes near")
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || revealed) return;
      const btn = btnRef.current;
      if (!btn) return;

      const rect = btn.getBoundingClientRect();
      if (rect.width === 0) return;

      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);

      if (dist <= PROXIMITY_SHOW_PX) {
        isInteractingRef.current = true;
        clearTimers();
        markSeenCuriosity();
        setHintVisible(true);
      } else if (dist > PROXIMITY_HIDE_PX && isInteractingRef.current) {
        isInteractingRef.current = false;
        if (closeTimerRef.current === null) {
          closeTimerRef.current = window.setTimeout(() => {
            if (!isInteractingRef.current) {
              setHintVisible(false);
            }
            closeTimerRef.current = null;
          }, 550);
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [revealed]);

  // Dismiss gracefully on scroll away or tap outside so it never obstructs
  useEffect(() => {
    if (!hintVisible) return;

    const onScroll = () => {
      if (window.scrollY > 130 && !isInteractingRef.current) {
        clearTimers();
        setHintVisible(false);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (anchorRef.current && target && !anchorRef.current.contains(target)) {
        isInteractingRef.current = false;
        clearTimers();
        setHintVisible(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [hintVisible]);

  const handleMouseEnter = () => {
    isInteractingRef.current = true;
    clearTimers();
    markSeenCuriosity();
    setHintVisible(true);
  };

  const handleMouseLeave = () => {
    isInteractingRef.current = false;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      if (!isInteractingRef.current) {
        setHintVisible(false);
      }
      closeTimerRef.current = null;
    }, 550);
  };

  const handleFocus = () => {
    isInteractingRef.current = true;
    clearTimers();
    markSeenCuriosity();
    setHintVisible(true);
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      isInteractingRef.current = false;
      setHintVisible(false);
    }
  };

  const handleActivate = () => {
    clearTimers();
    markSeenCuriosity();
    setHintVisible(false);
    setRevealed(true);
    onDiscover?.();
    onEnterMidnight?.();
  };

  return (
    <div
      ref={anchorRef}
      className={`secret-star-anchor is-${align}${
        hintVisible ? ' is-hinting' : ''
      } ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <button
        ref={btnRef}
        type="button"
        className={`secret-star-btn${revealed ? ' is-open' : ''}${
          hintVisible ? ' is-curious' : ''
        }`}
        aria-describedby={hintVisible ? `secret-curiosity-${align}` : undefined}
        aria-label="A hidden golden star"
        onClick={handleActivate}
      >
        <span className="secret-star-halo" aria-hidden="true" />
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="secret-star-glyph"
        >
          <path
            d="M12 2.4 Q12.85 11.15 21.6 12 Q12.85 12.85 12 21.6 Q11.15 12.85 2.4 12 Q11.15 11.15 12 2.4 Z"
            fill="currentColor"
          />
          <circle
            cx="19"
            cy="5.5"
            r="1.1"
            fill="#FFFAF0"
            className="secret-star-twinkle-dot"
          />
        </svg>
      </button>

      <div
        id={`secret-curiosity-${align}`}
        data-no-firework="true"
        className={`secret-curiosity-card${hintVisible ? ' is-visible' : ''}`}
        role="status"
        aria-live="polite"
        aria-hidden={!hintVisible}
      >
        <span className="secret-pointer-cue" aria-hidden="true">
          ↑
        </span>
        <p className="secret-curiosity-lead">{SECRET_STAR_INVITATION.lead}</p>
        {SECRET_STAR_INVITATION.lines.map((line, idx) => (
          <p key={idx} className="secret-curiosity-line">
            {line}
          </p>
        ))}
        <p className="secret-curiosity-cta">{SECRET_STAR_INVITATION.cta}</p>
      </div>
    </div>
  );
}

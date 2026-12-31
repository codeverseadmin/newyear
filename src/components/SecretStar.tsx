import { useEffect, useState } from 'react';
import { SECRET_STAR_INVITATION } from '../data/midnightContent';

interface SecretStarProps {
  className?: string;
  reducedMotion?: boolean;
  onAppear?: () => void;
  onDiscover?: () => void;
  onEnterMidnight?: () => void;
}

export function SecretStar({
  className = '',
  reducedMotion = false,
  onAppear,
  onDiscover,
  onEnterMidnight,
}: SecretStarProps) {
  const [starVisible, setStarVisible] = useState(reducedMotion);
  const [invitationVisible, setInvitationVisible] = useState(reducedMotion);
  const [clicked, setClicked] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setStarVisible(true);
      setInvitationVisible(true);
      onAppear?.();
      return;
    }

    const starTimer = window.setTimeout(() => {
      setStarVisible(true);
      onAppear?.();
    }, 320);

    const cardTimer = window.setTimeout(() => {
      setInvitationVisible(true);
    }, 760);

    return () => {
      window.clearTimeout(starTimer);
      window.clearTimeout(cardTimer);
    };
  }, [reducedMotion, onAppear]);

  const handleActivate = () => {
    if (clicked) return;
    setClicked(true);
    onDiscover?.();
    onEnterMidnight?.();
  };

  return (
    <div
      className={`secret-settled-dock${starVisible ? ' is-star-shown' : ''}${
        invitationVisible ? ' is-card-shown' : ''
      } ${className}`}
      aria-label="A hidden golden star"
    >
      <button
        type="button"
        className={`secret-star-btn is-curious${clicked ? ' is-open' : ''}`}
        aria-describedby="secret-curiosity-settled"
        aria-label="Tap the secret golden star"
        onClick={handleActivate}
      >
        <span className="secret-star-halo" aria-hidden="true" />
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="secret-star-glyph"
        >
          <path
            d="M12 2.2 Q12.88 11.12 21.8 12 Q12.88 12.88 12 21.8 Q11.12 12.88 2.2 12 Q11.12 11.12 12 2.2 Z"
            fill="currentColor"
          />
          <circle
            cx="19"
            cy="5.4"
            r="1.15"
            fill="#FFFAF0"
            className="secret-star-twinkle-dot"
          />
        </svg>
      </button>

      <div
        id="secret-curiosity-settled"
        data-no-firework="true"
        className={`secret-curiosity-card${invitationVisible ? ' is-visible' : ''}`}
        role="status"
        aria-live="polite"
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

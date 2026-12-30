import { OPENING_CONTENT } from '../data/journeyContent';
import { CrescentMoon } from './CrescentMoon';

interface OpeningSceneProps {
  isExiting: boolean;
  onEnter: () => void;
}

export function OpeningScene({ isExiting, onEnter }: OpeningSceneProps) {
  return (
    <section
      className={`scene scene-opening${isExiting ? ' is-exiting' : ''}`}
      aria-label="Opening"
    >
      <div className="opening-inner">
        <div className="opening-moon-wrap">
          <CrescentMoon size={88} className="moon-float" />
        </div>

        <h1 className="opening-title">{OPENING_CONTENT.greeting}</h1>
        <p className="opening-subtitle">{OPENING_CONTENT.subtitle}</p>

        <button
          type="button"
          className="universe-button"
          onClick={onEnter}
        >
          <span>{OPENING_CONTENT.ctaLabel}</span>
          <span className="universe-button-arrow" aria-hidden="true">
            →
          </span>
        </button>
      </div>
    </section>
  );
}

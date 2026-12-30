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

        <h1 className="opening-title">Hey you.</h1>
        <p className="opening-subtitle">I saved a little moment for you.</p>

        <button
          type="button"
          className="universe-button"
          onClick={onEnter}
        >
          <span>Enter your little universe</span>
          <span className="universe-button-arrow" aria-hidden="true">
            →
          </span>
        </button>
      </div>
    </section>
  );
}

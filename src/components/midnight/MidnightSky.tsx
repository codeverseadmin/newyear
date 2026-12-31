import { MIDNIGHT_SKY_CONTENT } from '../../data/midnightContent';

interface MidnightSkyProps {
  reducedMotion: boolean;
}

export function MidnightSky({ reducedMotion }: MidnightSkyProps) {
  return (
    <section
      className={`midnight-section sky-pause-section${
        reducedMotion ? ' is-reduced' : ''
      }`}
      aria-label="Midnight Celestial Sky"
    >
      <div className="celestial-rings-frame" aria-hidden="true">
        <span className="celestial-ring ring-outer" />
        <span className="celestial-ring ring-mid" />
        <span className="celestial-ring ring-inner" />
        <span className="celestial-ring-star">✦</span>
      </div>

      <p className="midnight-eyebrow">{MIDNIGHT_SKY_CONTENT.eyebrow}</p>
      <h2 className="midnight-section-title">{MIDNIGHT_SKY_CONTENT.title}</h2>
      <p className="midnight-section-subtitle sky-pause-caption">
        {MIDNIGHT_SKY_CONTENT.caption}
      </p>
    </section>
  );
}

interface SoundToggleProps {
  enabled: boolean;
  theme: 'dark' | 'twilight' | 'light' | 'midnight';
  onToggle: () => void;
}

export function SoundToggle({ enabled, theme, onToggle }: SoundToggleProps) {
  return (
    <button
      type="button"
      className={`sound-toggle-btn is-${theme}${enabled ? ' is-on' : ' is-off'}`}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute sound effects and ambience' : 'Enable sound effects and ambience'}
      title={enabled ? 'Sound is ON (click to mute)' : 'Sound is OFF (click to enable)'}
      data-no-firework="true"
      onClick={onToggle}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11 5L6 9H3v6h3l5 4V5z" />
        {enabled ? (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
          </>
        ) : (
          <path d="M16 9l5 6m0-6l-5 6" />
        )}
      </svg>
      <span className="sound-toggle-text" aria-hidden="true">
        {enabled ? 'ON' : 'OFF'}
      </span>
      <span className="sound-toggle-label-wide" aria-hidden="true">
        {enabled ? 'Sound on' : 'Sound off'}
      </span>
    </button>
  );
}

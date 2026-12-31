interface SoundToggleProps {
  enabled: boolean;
  theme: 'dark' | 'twilight' | 'light' | 'midnight';
  onToggle: () => void;
}

export function SoundToggle({ enabled, theme, onToggle }: SoundToggleProps) {
  return (
    <button
      type="button"
      className={`sound-toggle-btn is-${theme}${enabled ? ' is-on' : ''}`}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute celestial soundscape' : 'Enable celestial soundscape'}
      title={enabled ? 'Sound on' : 'Sound off'}
      data-no-firework="true"
      onClick={onToggle}
    >
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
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
    </button>
  );
}

import { useId } from 'react';

interface CrescentMoonProps {
  className?: string;
  size?: number;
}

export function CrescentMoon({ className = '', size = 84 }: CrescentMoonProps) {
  const maskId = useId();
  const gradId = useId();
  const auraId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={auraId} cx="42%" cy="52%" r="48%">
          <stop offset="0%" stopColor="#F2D79A" stopOpacity="0.16" />
          <stop offset="55%" stopColor="#F2D79A" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#F2D79A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gradId} x1="20" y1="22" x2="66" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFAF0" />
          <stop offset="58%" stopColor="#F2D79A" />
          <stop offset="100%" stopColor="#C9A86A" />
        </linearGradient>
        <mask id={maskId}>
          <rect width="100" height="100" fill="black" />
          <circle cx="47" cy="52" r="24" fill="white" />
          <circle cx="57.5" cy="44" r="20.5" fill="black" />
        </mask>
      </defs>

      <circle cx="46" cy="52" r="44" fill={`url(#${auraId})`} />

      {/* Subtle earthshine rim completing the lunar sphere */}
      <circle
        cx="47"
        cy="52"
        r="23.6"
        stroke="#B8C3D8"
        strokeOpacity="0.08"
        strokeWidth="0.7"
      />

      <circle cx="47" cy="52" r="24" fill={`url(#${gradId})`} mask={`url(#${maskId})`} />

      {/* Delicate companion glint near the upper horn */}
      <path
        d="M68 25 Q68.4 29 72.5 29.5 Q68.4 30 68 34 Q67.6 30 63.5 29.5 Q67.6 29 68 25 Z"
        fill="#FFFAF0"
        opacity="0.72"
      />
      <circle cx="24" cy="30" r="0.9" fill="#B8C3D8" opacity="0.55" />
    </svg>
  );
}

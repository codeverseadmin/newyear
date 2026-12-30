import { useEffect, useState } from 'react';

export type TransitionKind =
  | 'celestial-lift'
  | 'ivory-sweep'
  | 'champagne-return'
  | 'soft-dissolve';

interface ChapterTransitionVeilProps {
  transitionKey: number;
  kind: TransitionKind;
  reducedMotion: boolean;
}

export function ChapterTransitionVeil({
  transitionKey,
  kind,
  reducedMotion,
}: ChapterTransitionVeilProps) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (reducedMotion || transitionKey === 0) {
      setActive(false);
      return;
    }

    setActive(true);
    const timer = window.setTimeout(() => setActive(false), 620);
    return () => window.clearTimeout(timer);
  }, [transitionKey, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <div
      key={transitionKey}
      aria-hidden="true"
      className={`chapter-transition-veil kind-${kind}`}
    />
  );
}

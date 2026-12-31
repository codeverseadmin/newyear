import { useCallback, useEffect, useState } from 'react';
import { BlackRoseScene } from './BlackRoseScene';
import { ConstellationPuzzle } from './ConstellationPuzzle';
import { HiddenMessages } from './HiddenMessages';
import { MidnightEntrance } from './MidnightEntrance';
import { MidnightFinale } from './MidnightFinale';
import { MidnightLetter } from './MidnightLetter';
import { MidnightSky } from './MidnightSky';

interface MidnightChapterProps {
  reducedMotion: boolean;
  onPuzzleSound: (step: number, valid: boolean) => void;
  onMessageSound: (index: number) => void;
  onTriggerFinaleCelebration: () => void;
  onExit: () => void;
}

export function MidnightChapter({
  reducedMotion,
  onPuzzleSound,
  onMessageSound,
  onTriggerFinaleCelebration,
  onExit,
}: MidnightChapterProps) {
  const [enteredScenes, setEnteredScenes] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);
  const [blackout, setBlackout] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [enteredScenes, cycleKey]);

  const handleDarkenChange = useCallback((dark: boolean) => {
    setBlackout(dark);
  }, []);

  const handleReplay = () => {
    setBlackout(false);
    setEnteredScenes(false);
    setCycleKey((k) => k + 1);
  };

  return (
    <div
      key={cycleKey}
      className={`midnight-chapter-shell${blackout ? ' is-blackout' : ''}`}
    >
      <div className="midnight-obsidian-backdrop" aria-hidden="true" />
      <div className="midnight-blackout-veil" aria-hidden="true" />

      <div className="midnight-topbar">
        <button
          type="button"
          className="midnight-exit-btn"
          data-no-firework="true"
          onClick={onExit}
        >
          <span aria-hidden="true">←</span>
          <span>Return</span>
        </button>
      </div>

      {!enteredScenes ? (
        <MidnightEntrance
          reducedMotion={reducedMotion}
          onContinue={() => setEnteredScenes(true)}
        />
      ) : (
        <div className="midnight-flow">
          <BlackRoseScene reducedMotion={reducedMotion} />
          <ConstellationPuzzle
            reducedMotion={reducedMotion}
            onStepSound={onPuzzleSound}
          />
          <HiddenMessages onStarDiscover={onMessageSound} />
          <MidnightSky reducedMotion={reducedMotion} />
          <MidnightLetter reducedMotion={reducedMotion} />
          <MidnightFinale
            reducedMotion={reducedMotion}
            onDarkenChange={handleDarkenChange}
            onTriggerFinale={onTriggerFinaleCelebration}
            onReplay={handleReplay}
            onExit={onExit}
          />
        </div>
      )}
    </div>
  );
}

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
  onBlackRoseReveal: () => void;
  onPuzzleSound: (step: number, valid: boolean) => void;
  onPuzzleComplete: () => void;
  onMessageSound: (index: number) => void;
  onLetterEnter: () => void;
  onTriggerFinaleCelebration: () => void;
  onReplayAmbience: () => void;
  onExit: () => void;
}

export function MidnightChapter({
  reducedMotion,
  onBlackRoseReveal,
  onPuzzleSound,
  onPuzzleComplete,
  onMessageSound,
  onLetterEnter,
  onTriggerFinaleCelebration,
  onReplayAmbience,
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
    onReplayAmbience();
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
          <BlackRoseScene
            reducedMotion={reducedMotion}
            onReveal={onBlackRoseReveal}
          />
          <ConstellationPuzzle
            reducedMotion={reducedMotion}
            onStepSound={onPuzzleSound}
            onCompleted={onPuzzleComplete}
          />
          <HiddenMessages onStarDiscover={onMessageSound} />
          <MidnightSky reducedMotion={reducedMotion} />
          <MidnightLetter
            reducedMotion={reducedMotion}
            onEnterView={onLetterEnter}
          />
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

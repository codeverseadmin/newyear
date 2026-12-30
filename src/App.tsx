import { useEffect, useRef, useState } from 'react';
import { ChapterBetweenLines } from './components/ChapterBetweenLines';
import { ChapterLittleThings } from './components/ChapterLittleThings';
import { ChapterNav } from './components/ChapterNav';
import { Countdown } from './components/Countdown';
import { FinalScene } from './components/FinalScene';
import { InteractiveFireworks } from './components/InteractiveFireworks';
import { MidnightTransition } from './components/MidnightTransition';
import { OpeningScene } from './components/OpeningScene';
import { StarField } from './components/StarField';
import { CHAPTERS, type ChapterId } from './data/journeyContent';
import { hasMidnightPassed, useCountdown } from './hooks/useCountdown';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

type Phase = 'opening' | 'waiting' | 'journey';

export function App() {
  const reducedMotion = usePrefersReducedMotion();
  const countdown = useCountdown();

  const [phase, setPhase] = useState<Phase>('opening');
  const [exitingScene, setExitingScene] = useState<'opening' | 'waiting' | null>(null);
  const [currentChapter, setCurrentChapter] = useState<ChapterId>(1);
  const [highestUnlocked, setHighestUnlocked] = useState<ChapterId>(1);
  const [isChapterFading, setIsChapterFading] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  const transitionTimerRef = useRef<number | undefined>(undefined);
  const chapterTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== undefined) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (chapterTimerRef.current !== undefined) {
        window.clearTimeout(chapterTimerRef.current);
      }
    };
  }, []);

  const transitionToJourney = (fromScene: 'opening' | 'waiting') => {
    if (exitingScene !== null) return;

    const enterJourney = () => {
      window.scrollTo(0, 0);
      setCurrentChapter(1);
      setHighestUnlocked(1);
      setPhase('journey');
      setExitingScene(null);
    };

    if (reducedMotion) {
      enterJourney();
      return;
    }

    setExitingScene(fromScene);
    transitionTimerRef.current = window.setTimeout(
      enterJourney,
      fromScene === 'waiting' ? 520 : 420,
    );
  };

  // Automatically transition from Scene 02 countdown into Chapter I when midnight arrives.
  useEffect(() => {
    if (phase !== 'waiting' || !countdown.isReached || exitingScene !== null) {
      return;
    }

    transitionToJourney('waiting');
  }, [phase, countdown.isReached, exitingScene, reducedMotion]);

  const handleEnterUniverse = () => {
    if (exitingScene !== null) return;

    if (hasMidnightPassed()) {
      transitionToJourney('opening');
      return;
    }

    if (reducedMotion) {
      window.scrollTo(0, 0);
      setPhase('waiting');
      return;
    }

    setExitingScene('opening');
    transitionTimerRef.current = window.setTimeout(() => {
      window.scrollTo(0, 0);
      setPhase('waiting');
      setExitingScene(null);
    }, 420);
  };

  // TEMPORARY TESTING CONTROL: Reuses the exact waiting->journey transition.
  const handleSkipCountdown = () => {
    if (phase !== 'waiting') return;
    transitionToJourney('waiting');
  };

  const navigateToChapter = (target: ChapterId, incrementReplay = false) => {
    if (isChapterFading) return;

    const applyChapter = () => {
      window.scrollTo(0, 0);
      setCurrentChapter(target);
      setHighestUnlocked((prev) => (target > prev ? target : prev));
      if (incrementReplay) {
        setReplayKey((prev) => prev + 1);
      }
      setIsChapterFading(false);
    };

    if (reducedMotion) {
      applyChapter();
      return;
    }

    setIsChapterFading(true);
    chapterTimerRef.current = window.setTimeout(applyChapter, 320);
  };

  const handleReplay = () => {
    navigateToChapter(1, true);
  };

  const activeTheme =
    phase === 'journey'
      ? (CHAPTERS.find((c) => c.id === currentChapter)?.theme ?? 'dark')
      : 'dark';

  return (
    <div className={`app-shell theme-${activeTheme}`}>
      <StarField
        brightened={phase === 'journey' && currentChapter === 1}
        dustActive={phase === 'journey' && currentChapter === 1}
        reducedMotion={reducedMotion}
      />

      <InteractiveFireworks
        surfaceTone={activeTheme}
        reducedMotion={reducedMotion}
      />

      {phase === 'journey' && (
        <ChapterNav
          currentChapter={currentChapter}
          highestUnlocked={highestUnlocked}
          onSelectChapter={(chapter) => navigateToChapter(chapter)}
        />
      )}

      <main className="scene-layer">
        {phase === 'opening' && (
          <OpeningScene
            isExiting={exitingScene === 'opening'}
            onEnter={handleEnterUniverse}
          />
        )}

        {phase === 'waiting' && (
          <Countdown
            snapshot={countdown}
            isExiting={exitingScene === 'waiting'}
            onSkipCountdown={handleSkipCountdown}
          />
        )}

        {phase === 'journey' && (
          <div className={`journey-stage${isChapterFading ? ' is-fading' : ''}`}>
            {currentChapter === 1 && (
              <MidnightTransition
                replayKey={replayKey}
                reducedMotion={reducedMotion}
                onContinue={() => navigateToChapter(2)}
              />
            )}

            {currentChapter === 2 && (
              <ChapterBetweenLines
                replayKey={replayKey}
                reducedMotion={reducedMotion}
                onPrev={() => navigateToChapter(1)}
                onNext={() => navigateToChapter(3)}
              />
            )}

            {currentChapter === 3 && (
              <ChapterLittleThings
                replayKey={replayKey}
                reducedMotion={reducedMotion}
                onPrev={() => navigateToChapter(2)}
                onNext={() => navigateToChapter(4)}
              />
            )}

            {currentChapter === 4 && (
              <FinalScene
                replayKey={replayKey}
                reducedMotion={reducedMotion}
                onPrev={() => navigateToChapter(3)}
                onReplay={handleReplay}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

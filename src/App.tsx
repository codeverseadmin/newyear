import { useEffect, useRef, useState } from 'react';
import { ChapterBetweenLines } from './components/ChapterBetweenLines';
import { ChapterLittleThings } from './components/ChapterLittleThings';
import { ChapterNav } from './components/ChapterNav';
import {
  ChapterTransitionVeil,
  type TransitionKind,
} from './components/ChapterTransitionVeil';
import { Countdown } from './components/Countdown';
import { FinalScene } from './components/FinalScene';
import { InteractiveFireworks } from './components/InteractiveFireworks';
import { MidnightChapter } from './components/midnight/MidnightChapter';
import { SecretDiscovery } from './components/midnight/SecretDiscovery';
import { MidnightTransition } from './components/MidnightTransition';
import { OpeningScene } from './components/OpeningScene';
import { SoundToggle } from './components/SoundToggle';
import { StarField } from './components/StarField';
import { CHAPTERS, type ChapterId } from './data/journeyContent';
import { hasMidnightPassed, useCountdown } from './hooks/useCountdown';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { useSoundscape } from './hooks/useSoundscape';

type Phase = 'opening' | 'waiting' | 'journey';
type MidnightStage = 'none' | 'discovering' | 'active';

function getTransitionKind(from: ChapterId, to: ChapterId): TransitionKind {
  if (from === 1 && to === 2) return 'celestial-lift';
  if (from === 2 && to === 3) return 'ivory-sweep';
  if (from === 3 && to === 4) return 'champagne-return';
  return 'soft-dissolve';
}

export function App() {
  const reducedMotion = usePrefersReducedMotion();
  const countdown = useCountdown();
  const sound = useSoundscape(reducedMotion);

  const [phase, setPhase] = useState<Phase>('opening');
  const [exitingScene, setExitingScene] = useState<'opening' | 'waiting' | null>(null);
  const [currentChapter, setCurrentChapter] = useState<ChapterId>(1);
  const [highestUnlocked, setHighestUnlocked] = useState<ChapterId>(1);
  const [visitedChapters, setVisitedChapters] = useState<Set<ChapterId>>(() => new Set([1]));
  const [constellationLit, setConstellationLit] = useState(false);
  const [isChapterFading, setIsChapterFading] = useState(false);
  const [transitionKey, setTransitionKey] = useState(0);
  const [transitionKind, setTransitionKind] = useState<TransitionKind>('soft-dissolve');
  const [celebrationTrigger, setCelebrationTrigger] = useState(0);
  const [midnightFinaleTrigger, setMidnightFinaleTrigger] = useState(0);
  const [midnightStage, setMidnightStage] = useState<MidnightStage>('none');
  const [chapterFourSettled, setChapterFourSettled] = useState(false);
  const [finaleAwaitingTap, setFinaleAwaitingTap] = useState(false);
  const [finaleTapSignal, setFinaleTapSignal] = useState(0);
  const [replayKey] = useState(0);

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
      setVisitedChapters(new Set([1]));
      setPhase('journey');
      setExitingScene(null);
      sound.playMidnightCelebration();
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
      sound.playCountdownEnter();
      return;
    }

    setExitingScene('opening');
    transitionTimerRef.current = window.setTimeout(() => {
      window.scrollTo(0, 0);
      setPhase('waiting');
      setExitingScene(null);
      sound.playCountdownEnter();
    }, 420);
  };

  // TEMPORARY TESTING CONTROL: Reuses the exact waiting->journey transition.
  const handleSkipCountdown = () => {
    if (phase !== 'waiting') return;
    transitionToJourney('waiting');
  };

  const navigateToChapter = (target: ChapterId) => {
    if (isChapterFading) return;

    const kind = getTransitionKind(currentChapter, target);

    const applyChapter = () => {
      window.scrollTo(0, 0);
      if (target !== 4) {
        setFinaleAwaitingTap(false);
      }
      setCurrentChapter(target);
      setHighestUnlocked((prev) => (target > prev ? target : prev));

      setVisitedChapters((prev) => {
        const next = new Set(prev);
        next.add(target);
        return next;
      });

      sound.playChapterChime(target);
      setIsChapterFading(false);
    };

    if (reducedMotion) {
      applyChapter();
      return;
    }

    setTransitionKind(kind);
    setTransitionKey((k) => k + 1);
    setIsChapterFading(true);
    chapterTimerRef.current = window.setTimeout(applyChapter, 320);
  };

  const handleFinaleTapLaunch = () => {
    setFinaleAwaitingTap(false);
    setFinaleTapSignal((s) => s + 1);
    sound.playMidnightCelebration();
  };

  const handleReplayCelebration = () => {
    setCelebrationTrigger((c) => c + 1);
    sound.playMidnightCelebration();
  };

  const handleToggleConstellation = () => {
    setConstellationLit((prev) => {
      const next = !prev;
      if (next) sound.playStarWhisper();
      return next;
    });
  };

  const handleOpenMidnightSecret = () => {
    setFinaleAwaitingTap(false);
    setMidnightStage('discovering');
    sound.playMidnightDiscovery();
  };

  const handleEnterUnknown = () => {
    window.scrollTo(0, 0);
    setMidnightStage('active');
    sound.setAmbienceMode('midnight');
    sound.playMidnightEntrance();
  };

  const handleExitMidnight = () => {
    window.scrollTo(0, 0);
    setMidnightStage('none');
    sound.setAmbienceMode('universe');
    sound.playChapterChime(phase === 'journey' ? currentChapter : 1);
  };

  const handleTriggerMidnightFinale = () => {
    setMidnightFinaleTrigger((c) => c + 1);
    sound.playMidnightFinaleCelebration();
  };

  const activeTheme: 'dark' | 'twilight' | 'light' | 'midnight' =
    midnightStage !== 'none'
      ? 'midnight'
      : phase === 'journey'
        ? (CHAPTERS.find((c) => c.id === currentChapter)?.theme ?? 'dark')
        : 'dark';

  return (
    <div className={`app-shell theme-${activeTheme}`}>
      <StarField
        brightened={phase === 'journey' && currentChapter === 1}
        dustActive={(phase === 'journey' && currentChapter === 1) || midnightStage === 'active'}
        constellationLit={constellationLit || midnightStage !== 'none'}
        mode={midnightStage !== 'none' ? 'midnight' : 'universe'}
        reducedMotion={reducedMotion}
      />

      <InteractiveFireworks
        surfaceTone={activeTheme}
        reducedMotion={reducedMotion}
        celebrationTrigger={celebrationTrigger}
        midnightFinaleTrigger={midnightFinaleTrigger}
        nextTapGrand={
          midnightStage === 'none' &&
          phase === 'journey' &&
          currentChapter === 4 &&
          finaleAwaitingTap
        }
        onTapLaunch={handleFinaleTapLaunch}
        onLaunch={sound.playFireworkLaunch}
        onBurst={sound.playFireworkBurst}
      />

      <ChapterTransitionVeil
        transitionKey={transitionKey}
        kind={transitionKind}
        reducedMotion={reducedMotion}
      />

      <SoundToggle
        enabled={sound.soundEnabled}
        theme={activeTheme}
        onToggle={sound.toggleSound}
      />

      {phase === 'journey' && midnightStage === 'none' && (
        <ChapterNav
          currentChapter={currentChapter}
          highestUnlocked={highestUnlocked}
          onSelectChapter={(chapter) => navigateToChapter(chapter)}
        />
      )}

      {midnightStage === 'discovering' && (
        <SecretDiscovery
          reducedMotion={reducedMotion}
          onEnterUnknown={handleEnterUnknown}
          onCancel={handleExitMidnight}
        />
      )}

      <main className="scene-layer">
        {midnightStage === 'active' ? (
          <MidnightChapter
            reducedMotion={reducedMotion}
            onBlackRoseReveal={sound.playBlackRoseReveal}
            onPuzzleSound={sound.playPuzzleNote}
            onPuzzleComplete={sound.playPuzzleComplete}
            onMessageSound={sound.playMessageChime}
            onLetterEnter={sound.playMidnightLetterEnter}
            onTriggerFinaleCelebration={handleTriggerMidnightFinale}
            onReplayAmbience={() => {
              sound.setAmbienceMode('midnight');
              sound.playMidnightEntrance();
            }}
            onExit={handleExitMidnight}
          />
        ) : (
          <>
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
                onTickSound={sound.playCountdownTick}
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
                    constellationLit={constellationLit}
                    onToggleConstellation={handleToggleConstellation}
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
                    reducedMotion={reducedMotion}
                    allChaptersVisited={visitedChapters.size === 4}
                    initialSettled={chapterFourSettled}
                    finaleTapSignal={finaleTapSignal}
                    onFinaleAwaitingChange={setFinaleAwaitingTap}
                    onSettledChange={setChapterFourSettled}
                    onReplayCelebration={handleReplayCelebration}
                    onSecretAppear={sound.playSecretStarAppear}
                    onOpenMidnightSecret={handleOpenMidnightSecret}
                    onPrev={() => navigateToChapter(3)}
                  />
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

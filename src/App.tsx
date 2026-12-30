import { useEffect, useRef, useState } from 'react';
import { Countdown } from './components/Countdown';
import { FinalScene } from './components/FinalScene';
import { Letter } from './components/Letter';
import { MidnightTransition } from './components/MidnightTransition';
import { OpeningScene } from './components/OpeningScene';
import { StarField } from './components/StarField';
import { hasMidnightPassed, useCountdown } from './hooks/useCountdown';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

type Phase = 'opening' | 'waiting' | 'experience';

export function App() {
  const reducedMotion = usePrefersReducedMotion();
  const countdown = useCountdown();

  const [phase, setPhase] = useState<Phase>('opening');
  const [exitingScene, setExitingScene] = useState<'opening' | 'waiting' | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const [isReplaying, setIsReplaying] = useState(false);
  const [inTopSky, setInTopSky] = useState(true);

  const transitionTimerRef = useRef<number | undefined>(undefined);
  const replayTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== undefined) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (replayTimerRef.current !== undefined) {
        window.clearTimeout(replayTimerRef.current);
      }
    };
  }, []);

  // Automatically transition from Scene 02 to Scene 03 when midnight arrives.
  useEffect(() => {
    if (phase !== 'waiting' || !countdown.isReached || exitingScene === 'waiting') {
      return;
    }

    if (reducedMotion) {
      window.scrollTo(0, 0);
      setPhase('experience');
      return;
    }

    setExitingScene('waiting');
    transitionTimerRef.current = window.setTimeout(() => {
      window.scrollTo(0, 0);
      setPhase('experience');
      setExitingScene(null);
    }, 520);
  }, [phase, countdown.isReached, exitingScene, reducedMotion]);

  // Track whether the user is in the upper midnight scene for subtle rising stardust.
  useEffect(() => {
    if (phase !== 'experience') {
      setInTopSky(false);
      return;
    }

    const updateTopSky = () => {
      setInTopSky(window.scrollY < window.innerHeight * 0.65);
    };

    updateTopSky();
    window.addEventListener('scroll', updateTopSky, { passive: true });
    return () => window.removeEventListener('scroll', updateTopSky);
  }, [phase]);

  const handleEnterUniverse = () => {
    if (exitingScene !== null) return;

    const proceed = () => {
      window.scrollTo(0, 0);
      // Skip Scene 02 immediately if midnight has already passed.
      setPhase(hasMidnightPassed() ? 'experience' : 'waiting');
      setExitingScene(null);
    };

    if (reducedMotion) {
      proceed();
      return;
    }

    setExitingScene('opening');
    transitionTimerRef.current = window.setTimeout(proceed, 420);
  };

  const handleContinueToLetter = () => {
    const target = document.getElementById('letter-paper') ?? document.getElementById('letter-section');
    if (!target) return;
    target.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleReplay = () => {
    if (isReplaying) return;

    if (reducedMotion) {
      window.scrollTo(0, 0);
      setReplayKey((prev) => prev + 1);
      return;
    }

    setIsReplaying(true);
    replayTimerRef.current = window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
      setReplayKey((prev) => prev + 1);
      setIsReplaying(false);
    }, 360);
  };

  return (
    <div className="app-shell">
      <StarField
        brightened={phase === 'experience' && inTopSky}
        dustActive={phase === 'experience' && inTopSky}
        reducedMotion={reducedMotion}
      />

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
          />
        )}

        {phase === 'experience' && (
          <div className={`experience-flow${isReplaying ? ' is-replaying' : ''}`}>
            <MidnightTransition
              replayKey={replayKey}
              reducedMotion={reducedMotion}
              onContinue={handleContinueToLetter}
            />
            <Letter replayKey={replayKey} reducedMotion={reducedMotion} />
            <FinalScene
              replayKey={replayKey}
              reducedMotion={reducedMotion}
              onReplay={handleReplay}
            />
          </div>
        )}
      </main>
    </div>
  );
}

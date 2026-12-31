import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type AmbienceMode,
  type AudioDiagnostics,
  CelestialSoundscape,
} from '../audio/soundscape';
import type { ChapterId } from '../data/journeyContent';

const STORAGE_KEY = 'a-little-universe:sound';

export interface SoundControls {
  soundEnabled: boolean;
  toggleSound: () => void;
  setAmbienceMode: (mode: AmbienceMode) => void;
  playChapterChime: (chapter: ChapterId) => void;
  playCountdownEnter: () => void;
  playCountdownTick: (isImminent?: boolean) => void;
  playMidnightCelebration: () => void;
  playFireworkLaunch: () => void;
  playFireworkBurst: (isGrand?: boolean) => void;
  playSecretStarAppear: () => void;
  playStarWhisper: () => void;
  playMidnightDiscovery: () => void;
  playMidnightEntrance: () => void;
  playBlackRoseReveal: () => void;
  playPuzzleNote: (step: number, valid: boolean) => void;
  playPuzzleComplete: () => void;
  playMessageChime: (index: number) => void;
  playMidnightLetterEnter: () => void;
  playMidnightFinaleCelebration: () => void;
}

declare global {
  interface Window {
    __aluAudioDebug?: () => AudioDiagnostics;
  }
}

export function useSoundscape(reducedMotion: boolean): SoundControls {
  const engineRef = useRef<CelestialSoundscape | null>(null);

  const getEngine = useCallback((): CelestialSoundscape => {
    if (!engineRef.current || engineRef.current.isDisposed()) {
      engineRef.current = new CelestialSoundscape();
      engineRef.current.setReducedMotion(reducedMotion);
    }
    return engineRef.current;
  }, [reducedMotion]);

  // Always default to OFF on first visit; remember explicit opt-in cleanly.
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'on';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const engine = getEngine();
    engine.setReducedMotion(reducedMotion);
    window.__aluAudioDebug = () => getEngine().getDiagnostics();
    return () => {
      delete window.__aluAudioDebug;
    };
  }, [getEngine, reducedMotion]);

  // Never autoplay before user gesture: if visitor previously opted in,
  // arm audio silently until their first deliberate interaction.
  useEffect(() => {
    if (!soundEnabled) return;
    const engine = getEngine();
    if (engine.isActive()) return;

    const unlockOnGesture = (event: Event) => {
      const target = event.target as Element | null;
      if (target?.closest('.sound-toggle-btn')) return;

      getEngine().enable(false).catch(() => {});
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };

    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };
  }, [soundEnabled, getEngine]);

  useEffect(() => {
    const onVisibility = () => {
      engineRef.current?.handleVisibilityChange(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
    };
  }, []);

  const toggleSound = useCallback(() => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      // ignore storage restrictions
    }
    const engine = getEngine();
    if (next) {
      engine.enable(true).catch(() => {});
    } else {
      engine.disable();
    }
  }, [soundEnabled, getEngine]);

  const setAmbienceMode = useCallback(
    (mode: AmbienceMode) => getEngine().setAmbienceMode(mode),
    [getEngine],
  );
  const playChapterChime = useCallback(
    (chapter: ChapterId) => getEngine().playChapterChime(chapter),
    [getEngine],
  );
  const playCountdownEnter = useCallback(
    () => getEngine().playCountdownEnter(),
    [getEngine],
  );
  const playCountdownTick = useCallback(
    (isImminent?: boolean) => getEngine().playCountdownTick(isImminent),
    [getEngine],
  );
  const playMidnightCelebration = useCallback(
    () => getEngine().playMidnightCelebration(),
    [getEngine],
  );
  const playFireworkLaunch = useCallback(
    () => getEngine().playFireworkLaunch(),
    [getEngine],
  );
  const playFireworkBurst = useCallback(
    (isGrand?: boolean) => getEngine().playFireworkBurst(isGrand),
    [getEngine],
  );
  const playSecretStarAppear = useCallback(
    () => getEngine().playSecretStarAppear(),
    [getEngine],
  );
  const playStarWhisper = useCallback(
    () => getEngine().playStarWhisper(),
    [getEngine],
  );
  const playMidnightDiscovery = useCallback(
    () => getEngine().playMidnightDiscovery(),
    [getEngine],
  );
  const playMidnightEntrance = useCallback(
    () => getEngine().playMidnightEntrance(),
    [getEngine],
  );
  const playBlackRoseReveal = useCallback(
    () => getEngine().playBlackRoseReveal(),
    [getEngine],
  );
  const playPuzzleNote = useCallback(
    (step: number, valid: boolean) => getEngine().playPuzzleNote(step, valid),
    [getEngine],
  );
  const playPuzzleComplete = useCallback(
    () => getEngine().playPuzzleComplete(),
    [getEngine],
  );
  const playMessageChime = useCallback(
    (index: number) => getEngine().playMessageChime(index),
    [getEngine],
  );
  const playMidnightLetterEnter = useCallback(
    () => getEngine().playMidnightLetterEnter(),
    [getEngine],
  );
  const playMidnightFinaleCelebration = useCallback(
    () => getEngine().playMidnightFinaleCelebration(),
    [getEngine],
  );

  return {
    soundEnabled,
    toggleSound,
    setAmbienceMode,
    playChapterChime,
    playCountdownEnter,
    playCountdownTick,
    playMidnightCelebration,
    playFireworkLaunch,
    playFireworkBurst,
    playSecretStarAppear,
    playStarWhisper,
    playMidnightDiscovery,
    playMidnightEntrance,
    playBlackRoseReveal,
    playPuzzleNote,
    playPuzzleComplete,
    playMessageChime,
    playMidnightLetterEnter,
    playMidnightFinaleCelebration,
  };
}

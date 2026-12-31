import { useCallback, useEffect, useRef, useState } from 'react';
import { CelestialSoundscape } from '../audio/soundscape';
import type { ChapterId } from '../data/journeyContent';

const STORAGE_KEY = 'a-little-universe:sound';

export interface SoundControls {
  soundEnabled: boolean;
  toggleSound: () => void;
  playChapterChime: (chapter: ChapterId) => void;
  playMidnightCelebration: () => void;
  playFireworkLaunch: () => void;
  playFireworkBurst: (isGrand?: boolean) => void;
  playStarWhisper: () => void;
  playMidnightDiscovery: () => void;
  playPuzzleNote: (step: number, valid: boolean) => void;
  playMessageChime: (index: number) => void;
  playMidnightFinaleCelebration: () => void;
}

export function useSoundscape(reducedMotion: boolean): SoundControls {
  const engineRef = useRef<CelestialSoundscape | null>(null);
  if (!engineRef.current) {
    engineRef.current = new CelestialSoundscape();
  }

  // Always default to OFF on first visit; remember explicit opt-in cleanly.
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'on';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  // Never autoplay before user gesture: if visitor previously opted in,
  // arm audio silently until their first deliberate interaction.
  useEffect(() => {
    if (!soundEnabled) return;
    const engine = engineRef.current;
    if (!engine || engine.isActive()) return;

    const unlockOnGesture = (event: Event) => {
      const target = event.target as Element | null;
      if (target?.closest('.sound-toggle-btn')) return;

      engine.enable().catch(() => {});
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };

    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };
  }, [soundEnabled]);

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
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
      } catch {
        // ignore storage restrictions
      }
      if (next) {
        engineRef.current?.enable().catch(() => {});
      } else {
        engineRef.current?.disable();
      }
      return next;
    });
  }, []);

  const playChapterChime = useCallback((chapter: ChapterId) => {
    engineRef.current?.playChapterChime(chapter);
  }, []);

  const playMidnightCelebration = useCallback(() => {
    engineRef.current?.playMidnightCelebration();
  }, []);

  const playFireworkLaunch = useCallback(() => {
    engineRef.current?.playFireworkLaunch();
  }, []);

  const playFireworkBurst = useCallback((isGrand?: boolean) => {
    engineRef.current?.playFireworkBurst(isGrand);
  }, []);

  const playStarWhisper = useCallback(() => {
    engineRef.current?.playStarWhisper();
  }, []);

  const playMidnightDiscovery = useCallback(() => {
    engineRef.current?.playMidnightDiscovery();
  }, []);

  const playPuzzleNote = useCallback((step: number, valid: boolean) => {
    engineRef.current?.playPuzzleNote(step, valid);
  }, []);

  const playMessageChime = useCallback((index: number) => {
    engineRef.current?.playMessageChime(index);
  }, []);

  const playMidnightFinaleCelebration = useCallback(() => {
    engineRef.current?.playMidnightFinaleCelebration();
  }, []);

  return {
    soundEnabled,
    toggleSound,
    playChapterChime,
    playMidnightCelebration,
    playFireworkLaunch,
    playFireworkBurst,
    playStarWhisper,
    playMidnightDiscovery,
    playPuzzleNote,
    playMessageChime,
    playMidnightFinaleCelebration,
  };
}

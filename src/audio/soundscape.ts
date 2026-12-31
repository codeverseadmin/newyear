import type { ChapterId } from '../data/journeyContent';

/**
 * Zero-dependency Web Audio synthesizer for A Little Universe.
 * - Never autoplays before explicit user interaction.
 * - Uses compressor + analyser staging so subtle layers remain audible and warm
 *   across mobile and laptop speakers without clipping or overlap saturation.
 */

export type AmbienceMode = 'universe' | 'midnight' | 'midnight-letter';

export interface AudioDiagnostics {
  enabled: boolean;
  disposed: boolean;
  state: AudioContextState | 'uninitialized';
  sampleRate: number;
  ambienceMode: AmbienceMode;
  rms: number;
  peak: number;
  totalTriggeredEvents: number;
}

interface AmbientNodes {
  oscs: OscillatorNode[];
  filter: BiquadFilterNode;
  lfo: OscillatorNode;
  lfoGain: GainNode;
  bus: GainNode;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextConstructor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window &
    typeof globalThis & { webkitAudioContext?: AudioContextCtor };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

const AMBIENCE_FREQS: Record<AmbienceMode, number[]> = {
  // Warm D-Lydian celestial bed
  universe: [146.83, 220.0, 293.66, 369.99],
  // Deep obsidian fifths for Midnight Chapter
  midnight: [110.0, 164.81, 220.0, 329.63],
  // Softer midnight reading voicing
  'midnight-letter': [110.0, 164.81, 220.0, 293.66],
};

export class CelestialSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private analyserBuffer: Float32Array<ArrayBuffer> | null = null;
  private ambient: AmbientNodes | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private enabled = false;
  private disposed = false;
  private reducedMotion = false;
  private ambienceMode: AmbienceMode = 'universe';
  private lastChannelAt = new Map<string, number>();
  private disableTimer: number | null = null;
  private totalTriggeredEvents = 0;

  public isDisposed(): boolean {
    return this.disposed;
  }

  public isActive(): boolean {
    return (
      this.enabled &&
      !this.disposed &&
      this.ctx !== null &&
      this.ctx.state === 'running'
    );
  }

  public isArmed(): boolean {
    return this.enabled && !this.disposed;
  }

  public setReducedMotion(reduced: boolean) {
    this.reducedMotion = reduced;
    if (this.ambient && this.ctx) {
      const now = this.ctx.currentTime;
      this.ambient.lfo.frequency.setTargetAtTime(reduced ? 0.025 : 0.08, now, 0.25);
      this.ambient.lfoGain.gain.setTargetAtTime(reduced ? 0.008 : 0.022, now, 0.25);
    }
  }

  private canFire(channel: string, cooldownMs: number): boolean {
    const now = performance.now();
    const prev = this.lastChannelAt.get(channel) ?? 0;
    if (now - prev < cooldownMs) return false;
    this.lastChannelAt.set(channel, now);
    return true;
  }

  private ensureContext(): AudioContext | null {
    if (this.disposed) return null;
    if (this.ctx) return this.ctx;
    const Ctor = getAudioContextConstructor();
    if (!Ctor) return null;

    try {
      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0, ctx.currentTime);

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(3.5, ctx.currentTime);
      compressor.attack.setValueAtTime(0.004, ctx.currentTime);
      compressor.release.setValueAtTime(0.22, ctx.currentTime);

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;

      master.connect(compressor);
      compressor.connect(analyser);
      analyser.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.analyser = analyser;
      this.analyserBuffer = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
      this.noiseBuffer = this.buildNoiseBuffer(ctx);
      return ctx;
    } catch {
      return null;
    }
  }

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 1.6);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      channel[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Call directly inside a user gesture handler whenever enabling audio.
   */
  public async enable(playWelcome = false): Promise<boolean> {
    if (this.disposed) return false;
    if (this.disableTimer !== null) {
      window.clearTimeout(this.disableTimer);
      this.disableTimer = null;
    }

    this.enabled = true;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    try {
      // Trigger resume synchronously in gesture stack before awaiting
      const resumePromise =
        ctx.state === 'suspended' ? ctx.resume() : Promise.resolve();
      await resumePromise;

      if (!this.enabled || this.disposed) return false;

      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.92, now + 0.25);

      this.startAmbience();
      if (playWelcome) {
        this.playWelcomeChord();
      }
      return ctx.state === 'running';
    } catch {
      return false;
    }
  }

  public disable() {
    this.enabled = false;
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0, now + 0.22);

    const ctxRef = this.ctx;
    if (this.disableTimer !== null) {
      window.clearTimeout(this.disableTimer);
    }
    this.disableTimer = window.setTimeout(() => {
      this.disableTimer = null;
      if (!this.enabled) {
        this.stopAmbience();
        if (ctxRef.state === 'running') {
          ctxRef.suspend().catch(() => {});
        }
      }
    }, 260);
  }

  public handleVisibilityChange(hidden: boolean) {
    if (!this.ctx || !this.masterGain || !this.enabled || this.disposed) return;

    const now = this.ctx.currentTime;
    if (hidden) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0, now, 0.08);
      this.ctx.suspend().catch(() => {});
    } else if (document.visibilityState === 'visible') {
      this.ctx
        .resume()
        .then(() => {
          if (this.enabled && !this.disposed && this.ctx && this.masterGain) {
            const t = this.ctx.currentTime;
            this.masterGain.gain.cancelScheduledValues(t);
            this.masterGain.gain.linearRampToValueAtTime(0.92, t + 0.35);
          }
        })
        .catch(() => {});
    }
  }

  public setAmbienceMode(mode: AmbienceMode) {
    this.ambienceMode = mode;
    if (!this.ctx || !this.ambient || !this.enabled) return;

    const now = this.ctx.currentTime;
    const freqs = AMBIENCE_FREQS[mode];
    this.ambient.oscs.forEach((osc, idx) => {
      const targetFreq = freqs[idx % freqs.length];
      osc.frequency.cancelScheduledValues(now);
      osc.frequency.setValueAtTime(osc.frequency.value, now);
      osc.frequency.exponentialRampToValueAtTime(targetFreq, now + 1.1);
    });

    const targetCutoff =
      mode === 'midnight-letter' ? 270 : mode === 'midnight' ? 350 : 540;
    const targetLevel = mode === 'midnight-letter' ? 0.115 : 0.145;
    this.ambient.filter.frequency.setTargetAtTime(targetCutoff, now, 0.45);
    this.ambient.bus.gain.setTargetAtTime(targetLevel, now, 0.55);
  }

  private startAmbience() {
    if (!this.ctx || !this.masterGain || this.ambient) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(0.7, now);
    const initialCutoff =
      this.ambienceMode === 'midnight-letter'
        ? 270
        : this.ambienceMode === 'midnight'
          ? 350
          : 540;
    filter.frequency.setValueAtTime(initialCutoff, now);

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    const targetGain = this.ambienceMode === 'midnight-letter' ? 0.115 : 0.145;
    bus.gain.linearRampToValueAtTime(targetGain, now + 1.2);

    filter.connect(bus);
    bus.connect(this.masterGain);

    const freqs = AMBIENCE_FREQS[this.ambienceMode];
    const oscs = freqs.map((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = index % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const voiceGain = ctx.createGain();
      const weights = [0.46, 0.28, 0.22, 0.14];
      voiceGain.gain.setValueAtTime(weights[index] ?? 0.18, now);
      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start(now);
      return osc;
    });

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(this.reducedMotion ? 0.025 : 0.08, now);
    lfoGain.gain.setValueAtTime(this.reducedMotion ? 0.008 : 0.022, now);
    lfo.connect(lfoGain);
    lfoGain.connect(bus.gain);
    lfo.start(now);

    this.ambient = { oscs, filter, lfo, lfoGain, bus };
  }

  private stopAmbience() {
    if (!this.ambient) return;
    const { oscs, filter, lfo, lfoGain, bus } = this.ambient;
    this.ambient = null;

    for (const osc of oscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    }
    try {
      lfo.stop();
      lfo.disconnect();
      lfoGain.disconnect();
      filter.disconnect();
      bus.disconnect();
    } catch {
      // ignore
    }
  }

  private ensureReadyForEffect(): AudioContext | null {
    if (!this.enabled || this.disposed) return null;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return null;
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (this.enabled && !this.disposed && this.masterGain) {
            this.masterGain.gain.setTargetAtTime(0.92, ctx.currentTime, 0.08);
            this.startAmbience();
          }
        })
        .catch(() => {});
    } else if (!this.ambient) {
      this.startAmbience();
    }
    this.totalTriggeredEvents += 1;
    return ctx;
  }

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    wave: OscillatorType = 'sine',
    harmonicRatio = 2,
  ) {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * harmonicRatio, startTime);
    overGain.gain.setValueAtTime(0.24, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.04);
    overtone.stop(startTime + duration + 0.04);
  }

  private playAirBreath(
    startTime: number,
    startFreq: number,
    endFreq: number,
    duration: number,
    peakGain: number,
  ) {
    if (!this.ctx || !this.noiseBuffer || !this.masterGain) return;
    const ctx = this.ctx;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.0, startTime);
    filter.frequency.setValueAtTime(startFreq, startTime);
    filter.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + duration * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(startTime);
    src.stop(startTime + duration + 0.05);
  }

  private playWelcomeChord() {
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440.0, 587.33, 739.99].forEach((freq, idx) => {
      this.playTone(freq, now + idx * 0.08, 1.5, 0.12);
    });
  }

  public playChapterChime(chapter: ChapterId) {
    if (!this.canFire('chime', 180)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;

    this.playAirBreath(now, 260, 920, 0.55, 0.07);
    const chords: Record<ChapterId, number[]> = {
      1: [587.33, 880.0],
      2: [659.25, 987.77],
      3: [739.99, 1108.73],
      4: [440.0, 587.33, 739.99],
    };
    chords[chapter].forEach((freq, idx) => {
      this.playTone(freq, now + idx * 0.11, 1.65, 0.145);
    });
  }

  public playCountdownEnter() {
    if (!this.canFire('chime', 200)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880.0].forEach((freq, idx) => {
      this.playTone(freq, now + idx * 0.1, 1.3, 0.12);
    });
  }

  public playCountdownTick(isImminent = false) {
    if (!this.canFire('tick', 750)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isImminent ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isImminent ? 1046.5 : 880.0, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(isImminent ? 0.11 : 0.08, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playMidnightCelebration() {
    if (!this.canFire('celebration', 320)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;

    this.playAirBreath(now, 240, 1280, 0.85, 0.1);
    const notes = [293.66, 369.99, 440.0, 587.33, 659.25, 739.99, 880.0];
    notes.forEach((freq, idx) => {
      this.playTone(freq, now + 0.18 + idx * 0.13, 2.6, 0.15);
    });
  }

  public playFireworkLaunch() {
    if (!this.canFire('launch', 75)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    this.playAirBreath(ctx.currentTime, 260, 1180, 0.4, 0.115);
  }

  public playFireworkBurst(isGrand = false) {
    if (!this.canFire('burst', 75)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Warm resonant low bloom
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(isGrand ? 118 : 102, now);
    thump.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    thumpGain.gain.setValueAtTime(isGrand ? 0.26 : 0.19, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    thump.connect(thumpGain);
    thumpGain.connect(this.masterGain);
    thump.start(now);
    thump.stop(now + 0.28);

    // Delicate sparkle decay
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1600, now);

      const sparkGain = ctx.createGain();
      sparkGain.gain.setValueAtTime(0.0001, now);
      sparkGain.gain.linearRampToValueAtTime(isGrand ? 0.13 : 0.085, now + 0.025);
      sparkGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + (isGrand ? 1.0 : 0.68),
      );

      src.connect(filter);
      filter.connect(sparkGain);
      sparkGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + (isGrand ? 1.05 : 0.72));
    }

    const glints = isGrand ? [1174.66, 1479.98, 1760.0] : [1318.51, 1760.0];
    glints.forEach((freq, i) => {
      this.playTone(freq, now + 0.04 + i * 0.065, isGrand ? 1.15 : 0.8, 0.08);
    });
  }

  public playSecretStarAppear() {
    if (!this.canFire('star-appear', 500)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;
    [987.77, 1318.51, 1567.98, 1975.53].forEach((freq, i) => {
      this.playTone(freq, now + i * 0.085, 1.35, 0.105);
    });
  }

  public playStarWhisper() {
    if (!this.canFire('whisper', 200)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(1046.5, now, 1.45, 0.125);
    this.playTone(1567.98, now + 0.09, 1.55, 0.095);
  }

  public playMidnightDiscovery() {
    if (!this.canFire('discovery', 350)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playAirBreath(now, 220, 740, 0.65, 0.08);
    [369.99, 554.37, 830.61, 1174.66].forEach((freq, idx) => {
      this.playTone(freq, now + idx * 0.13, 2.25, 0.145);
    });
  }

  public playMidnightEntrance() {
    if (!this.canFire('entrance', 400)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const deep = ctx.createOscillator();
    const deepGain = ctx.createGain();
    deep.type = 'sine';
    deep.frequency.setValueAtTime(92, now);
    deep.frequency.exponentialRampToValueAtTime(55, now + 1.4);
    deepGain.gain.setValueAtTime(0.0001, now);
    deepGain.gain.linearRampToValueAtTime(0.22, now + 0.25);
    deepGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
    deep.connect(deepGain);
    deepGain.connect(this.masterGain);
    deep.start(now);
    deep.stop(now + 1.7);

    [164.81, 246.94, 493.88, 659.25].forEach((freq, idx) => {
      this.playTone(freq, now + 0.1 + idx * 0.16, 2.5, 0.14, 'triangle');
    });
  }

  public playBlackRoseReveal() {
    if (!this.canFire('rose', 800)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;
    [659.25, 830.61, 987.77, 1318.51].forEach((freq, idx) => {
      this.playTone(freq, now + idx * 0.11, 1.85, 0.115);
    });
  }

  public playPuzzleNote(step: number, valid: boolean) {
    if (!this.canFire('puzzle', 55)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (!valid) {
      this.playTone(246.94, now, 0.42, 0.11, 'triangle', 1.5);
      return;
    }

    const notes = [587.33, 659.25, 739.99, 880.0, 987.77];
    const freq = notes[Math.min(notes.length - 1, Math.max(0, step))];
    this.playTone(freq, now, 1.5, 0.155);
  }

  public playPuzzleComplete() {
    if (!this.canFire('puzzle-done', 400)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 739.99, 880.0, 1108.73, 1479.98].forEach((freq, idx) => {
      this.playTone(freq, now + 0.08 + idx * 0.11, 2.15, 0.15);
    });
  }

  public playMessageChime(index: number) {
    if (!this.canFire('message', 110)) return;
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [659.25, 739.99, 880.0, 987.77, 1174.66];
    const base = notes[index % notes.length];
    this.playTone(base, now, 1.45, 0.135);
    this.playTone(base * 1.5, now + 0.075, 1.55, 0.09);
  }

  public playMidnightLetterEnter() {
    if (!this.canFire('letter-enter', 1000)) return;
    this.setAmbienceMode('midnight-letter');
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440.0, 659.25].forEach((freq, idx) => {
      this.playTone(freq, now + idx * 0.16, 2.0, 0.09);
    });
  }

  public playMidnightFinaleCelebration() {
    if (!this.canFire('finale-midnight', 500)) return;
    this.setAmbienceMode('midnight');
    const ctx = this.ensureReadyForEffect();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playAirBreath(now, 210, 1360, 1.0, 0.12);
    const arc = [220.0, 293.66, 369.99, 440.0, 554.37, 659.25, 880.0, 1174.66, 1479.98];
    arc.forEach((freq, idx) => {
      this.playTone(freq, now + 0.12 + idx * 0.13, 2.9, 0.155);
    });
  }

  public getDiagnostics(): AudioDiagnostics {
    let rms = 0;
    let peak = 0;
    if (this.analyser && this.analyserBuffer && this.ctx?.state === 'running') {
      this.analyser.getFloatTimeDomainData(this.analyserBuffer);
      let sumSq = 0;
      for (let i = 0; i < this.analyserBuffer.length; i++) {
        const v = Math.abs(this.analyserBuffer[i]);
        sumSq += v * v;
        if (v > peak) peak = v;
      }
      rms = Math.sqrt(sumSq / this.analyserBuffer.length);
    }

    return {
      enabled: this.enabled,
      disposed: this.disposed,
      state: this.ctx?.state ?? 'uninitialized',
      sampleRate: this.ctx?.sampleRate ?? 0,
      ambienceMode: this.ambienceMode,
      rms,
      peak,
      totalTriggeredEvents: this.totalTriggeredEvents,
    };
  }

  public dispose() {
    this.disposed = true;
    this.enabled = false;
    if (this.disableTimer !== null) {
      window.clearTimeout(this.disableTimer);
      this.disableTimer = null;
    }
    this.stopAmbience();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.analyser = null;
      this.analyserBuffer = null;
      this.noiseBuffer = null;
    }
  }
}

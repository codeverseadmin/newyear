import { useEffect, useRef } from 'react';

interface Rocket {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  curveOffset: number;
  age: number;
  duration: number;
  rgb: string;
  isGrand: boolean;
  trail: Array<{ x: number; y: number }>;
}

interface DelayedSubBurst {
  x: number;
  y: number;
  triggerAt: number;
  rgb: string;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  drag: number;
  gravity: number;
  rgb: string;
  size: number;
  isSecondary: boolean;
  twinklePhase: number;
  trail: Array<{ x: number; y: number }>;
}

interface SkyBloom {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  decay: number;
  rgb: string;
  isReducedCue?: boolean;
}

interface CelestialRingWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  rgb: string;
}

interface InteractiveFireworksProps {
  surfaceTone: 'dark' | 'twilight' | 'light' | 'midnight';
  reducedMotion: boolean;
  celebrationTrigger?: number;
  midnightFinaleTrigger?: number;
  nextTapGrand?: boolean;
  onTapLaunch?: () => void;
  onLaunch?: () => void;
  onBurst?: (isGrand: boolean) => void;
}

const DARK_PALETTE = [
  '242, 215, 154', // Champagne gold
  '255, 250, 240', // Warm ivory
  '184, 195, 216', // Muted lavender
  '220, 232, 255', // Soft blue-white
];

const LIGHT_PALETTE = [
  '184, 134, 45',  // Rich antique gold
  '138, 96, 36',   // Burnished bronze
  '32, 52, 92',    // Deep celestial navy
  '88, 110, 154',  // Muted twilight slate
];

const MIDNIGHT_PALETTE = [
  '216, 180, 106', // Champagne gold #D8B46A
  '244, 240, 232', // Warm ivory #F4F0E8
  '199, 203, 212', // Moon silver #C7CBD4
  '232, 206, 146', // Pale star gold
];

const MAX_ROCKETS = 6;
const MAX_PARTICLES = 460;
const INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, [role="button"], [data-no-firework]';

function pickPaletteColor(palette: string[], primaryRgb?: string): string {
  const r = Math.random();
  if (primaryRgb && r < 0.48) return primaryRgb;
  if (r < 0.72) return palette[0];
  if (r < 0.87) return palette[1];
  if (r < 0.95) return palette[2];
  return palette[3];
}

export function InteractiveFireworks({
  surfaceTone,
  reducedMotion,
  celebrationTrigger = 0,
  midnightFinaleTrigger = 0,
  nextTapGrand = false,
  onTapLaunch,
  onLaunch,
  onBurst,
}: InteractiveFireworksProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const surfaceToneRef = useRef(surfaceTone);
  const reducedMotionRef = useRef(reducedMotion);
  const nextTapGrandRef = useRef(nextTapGrand);
  const onTapLaunchRef = useRef(onTapLaunch);
  const onLaunchRef = useRef(onLaunch);
  const onBurstRef = useRef(onBurst);
  const celebrationFnRef = useRef<(() => void) | null>(null);
  const midnightFinaleFnRef = useRef<(() => void) | null>(null);

  surfaceToneRef.current = surfaceTone;
  reducedMotionRef.current = reducedMotion;
  nextTapGrandRef.current = nextTapGrand;
  onTapLaunchRef.current = onTapLaunch;
  onLaunchRef.current = onLaunch;
  onBurstRef.current = onBurst;

  useEffect(() => {
    if (celebrationTrigger > 0) {
      celebrationFnRef.current?.();
    }
  }, [celebrationTrigger]);

  useEffect(() => {
    if (midnightFinaleTrigger > 0) {
      midnightFinaleFnRef.current?.();
    }
  }, [midnightFinaleTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const rockets: Rocket[] = [];
    const particles: BurstParticle[] = [];
    const blooms: SkyBloom[] = [];
    const rings: CelestialRingWave[] = [];
    const delayedBursts: DelayedSubBurst[] = [];
    const pointers = new Map<number, { x: number; y: number; time: number }>();
    const pendingTimers: number[] = [];

    const scheduleTimeout = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        const idx = pendingTimers.indexOf(id);
        if (idx >= 0) pendingTimers.splice(idx, 1);
        fn();
      }, ms);
      pendingTimers.push(id);
    };

    let tapCounter = 0;
    let rafId = 0;
    let lastTs = performance.now();

    const activePalette = () => {
      if (surfaceToneRef.current === 'light') return LIGHT_PALETTE;
      if (surfaceToneRef.current === 'midnight') return MIDNIGHT_PALETTE;
      return DARK_PALETTE;
    };

    const enforceParticleBudget = (incomingCount: number) => {
      const overflow = particles.length + incomingCount - MAX_PARTICLES;
      if (overflow > 0) {
        particles.splice(0, Math.min(overflow, particles.length));
      }
    };

    const spawnExhaust = (x: number, y: number, rgb: string) => {
      if (particles.length >= MAX_PARTICLES) return;
      particles.push({
        x: x + (Math.random() - 0.5) * 2.2,
        y,
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.45 + Math.random() * 0.65,
        alpha: 0.68,
        decay: 0.032 + Math.random() * 0.018,
        drag: 0.94,
        gravity: 0.016,
        rgb,
        size: 0.75 + Math.random() * 0.45,
        isSecondary: true,
        twinklePhase: Math.random() * Math.PI * 2,
        trail: [],
      });
    };

    const spawnSubBurst = (x: number, y: number, rgb: string) => {
      const palette = activePalette();
      const count = 14;
      enforceParticleBudget(count);
      const scale = Math.min(1.05, Math.max(0.75, Math.min(width, height) / 500));

      blooms.push({
        x,
        y,
        radius: 24,
        alpha: surfaceToneRef.current === 'light' ? 0.14 : 0.22,
        decay: 0.018,
        rgb,
      });

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const speed = (0.95 + Math.random() * 1.15) * scale;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.15,
          alpha: 0.92,
          decay: 0.01 + Math.random() * 0.006,
          drag: 0.956,
          gravity: 0.022,
          rgb: i % 2 === 0 ? palette[1] : rgb,
          size: 0.8 + Math.random() * 0.55,
          isSecondary: true,
          twinklePhase: Math.random() * Math.PI * 2,
          trail: [],
        });
      }
    };

    const detonateAt = (x: number, y: number, primaryRgb: string, isGrand: boolean, nowMs: number) => {
      const palette = activePalette();
      const scale = Math.min(1.28, Math.max(0.8, Math.min(width, height) / 470));

      blooms.push({
        x,
        y,
        radius: Math.min(isGrand ? 76 : 58, Math.max(38, width * (isGrand ? 0.14 : 0.11))),
        alpha: surfaceToneRef.current === 'light' ? (isGrand ? 0.24 : 0.19) : isGrand ? 0.34 : 0.26,
        decay: isGrand ? 0.011 : 0.014,
        rgb: primaryRgb,
      });

      // Outer layered crown streaks (varied sizes)
      const outerCount = isGrand ? 60 : 42;
      const innerCount = isGrand ? 22 : 16;
      const sparkleCount = isGrand ? 26 : 18;
      enforceParticleBudget(outerCount + innerCount + sparkleCount);

      for (let i = 0; i < outerCount; i++) {
        const angle = (i / outerCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        const speed = (2.1 + Math.random() * (isGrand ? 2.65 : 2.1)) * scale;
        const tierSize = i % 3 === 0 ? 1.85 : i % 3 === 1 ? 1.35 : 0.95;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.38,
          alpha: 0.98,
          decay: (isGrand ? 0.0058 : 0.0068) + Math.random() * 0.0042,
          drag: 0.967,
          gravity: 0.028,
          rgb: isGrand && i % 4 !== 0 ? palette[0] : pickPaletteColor(palette, primaryRgb),
          size: tierSize,
          isSecondary: false,
          twinklePhase: Math.random() * Math.PI * 2,
          trail: [],
        });
      }

      // Inner layered filament ring
      for (let i = 0; i < innerCount; i++) {
        const angle = (i / innerCount) * Math.PI * 2 + Math.random() * 0.2;
        const speed = (1.1 + Math.random() * 0.95) * scale;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.2,
          alpha: 0.94,
          decay: 0.0082 + Math.random() * 0.0045,
          drag: 0.96,
          gravity: 0.024,
          rgb: i % 3 === 0 ? palette[3] : palette[1],
          size: 0.85 + Math.random() * 0.45,
          isSecondary: false,
          twinklePhase: Math.random() * Math.PI * 2,
          trail: [],
        });
      }

      // Secondary twinkling embers
      for (let i = 0; i < sparkleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.7 + Math.random() * 1.55) * scale;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.14,
          alpha: 0.9,
          decay: 0.009 + Math.random() * 0.006,
          drag: 0.952,
          gravity: 0.019,
          rgb: i % 3 === 0 ? palette[3] : palette[1],
          size: 0.72 + Math.random() * 0.45,
          isSecondary: true,
          twinklePhase: Math.random() * Math.PI * 2,
          trail: [],
        });
      }

      // Subtle secondary bursts on grand champagne celebrations
      if (isGrand) {
        if (surfaceToneRef.current === 'midnight') {
          rings.push({
            x,
            y,
            radius: 10,
            maxRadius: Math.min(130, width * 0.24),
            alpha: 0.45,
            rgb: palette[2],
          });
        }
        const spread = Math.min(62, width * 0.13);
        const offsets = [
          [-spread, -spread * 0.45],
          [spread, -spread * 0.35],
          [0, -spread * 0.8],
        ];
        offsets.forEach(([ox, oy], idx) => {
          const sx = Math.max(24, Math.min(width - 24, x + ox));
          const sy = Math.max(24, Math.min(height - 24, y + oy));
          delayedBursts.push({
            x: sx,
            y: sy,
            triggerAt: nowMs + 220 + idx * 90,
            rgb: idx === 1 ? palette[1] : palette[0],
          });
        });
      }

      onBurstRef.current?.(isGrand);
    };

    const launchTo = (targetX: number, targetY: number, forceGrand = false) => {
      const palette = activePalette();
      tapCounter += 1;
      const isGrand = forceGrand || (tapCounter >= 4 && tapCounter % 5 === 0);
      const rgb = isGrand
        ? palette[0]
        : palette[Math.floor(Math.random() * palette.length)];

      if (reducedMotionRef.current) {
        blooms.push({
          x: targetX,
          y: targetY,
          radius: isGrand ? 36 : 28,
          alpha: 0.38,
          decay: 0.013,
          rgb,
          isReducedCue: true,
        });
        onBurstRef.current?.(isGrand);
        ensureRunning();
        return;
      }

      if (rockets.length >= MAX_ROCKETS) {
        rockets.shift();
      }

      const startY = height + 16;
      const lateralDrift = (Math.random() - 0.5) * Math.min(72, width * 0.14);
      const startX = Math.max(20, Math.min(width - 20, targetX + lateralDrift));
      const dy = Math.max(28, startY - targetY);
      const duration = Math.min(46, Math.max(24, Math.round(dy / 16)));
      const curveOffset = (Math.random() - 0.5) * Math.min(24, width * 0.05);

      rockets.push({
        startX,
        startY,
        targetX,
        targetY,
        curveOffset,
        age: 0,
        duration,
        rgb,
        isGrand,
        trail: [],
      });

      onLaunchRef.current?.();
      ensureRunning();
    };

    celebrationFnRef.current = () => {
      launchTo(width * 0.5, height * 0.28, true);
      scheduleTimeout(() => {
        launchTo(width * 0.26, height * 0.24, true);
      }, 220);
      scheduleTimeout(() => {
        launchTo(width * 0.74, height * 0.22, true);
      }, 440);
    };

    midnightFinaleFnRef.current = () => {
      const cx = width * 0.5;
      const cy = height * 0.34;
      rings.push({
        x: cx,
        y: cy,
        radius: 12,
        maxRadius: Math.min(210, width * 0.42),
        alpha: 0.55,
        rgb: MIDNIGHT_PALETTE[0],
      });
      launchTo(cx, cy, true);
      const waveOffsets: Array<[number, number, number]> = [
        [0.24, 0.28, 320],
        [0.76, 0.26, 560],
        [0.36, 0.2, 920],
        [0.65, 0.22, 1220],
      ];
      for (const [rx, ry, delay] of waveOffsets) {
        scheduleTimeout(() => {
          if (surfaceToneRef.current === 'midnight') {
            launchTo(width * rx, height * ry, true);
          }
        }, delay);
      }
      scheduleTimeout(() => {
        if (surfaceToneRef.current === 'midnight') {
          rings.push({
            x: cx,
            y: cy,
            radius: 18,
            maxRadius: Math.min(260, width * 0.52),
            alpha: 0.42,
            rgb: MIDNIGHT_PALETTE[2],
          });
          ensureRunning();
        }
      }, 1150);
    };

    const frame = (now: number) => {
      const dtFactor = Math.min(2.2, Math.max(0.4, (now - lastTs) / 16.667));
      lastTs = now;

      ctx.clearRect(0, 0, width, height);

      // Process delayed secondary sub-bursts
      for (let i = delayedBursts.length - 1; i >= 0; i--) {
        if (now >= delayedBursts[i].triggerAt) {
          const item = delayedBursts[i];
          delayedBursts.splice(i, 1);
          spawnSubBurst(item.x, item.y, item.rgb);
        }
      }

      // Ascend rockets with natural acceleration-then-apex deceleration
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.age += dtFactor;

        const p = Math.min(1, r.age / r.duration);
        // Smooth ease-out cubic mimics rapid launch slowing gracefully toward apex
        const eased = 1 - Math.pow(1 - p, 2.35);
        const x =
          r.startX +
          (r.targetX - r.startX) * p +
          Math.sin(p * Math.PI) * r.curveOffset;
        const y = r.startY + (r.targetY - r.startY) * eased;

        r.trail.push({ x, y });
        if (r.trail.length > 14) r.trail.shift();

        if (Math.random() < 0.78) {
          spawnExhaust(x, y, r.rgb);
        }

        if (r.trail.length > 1) {
          for (let j = 1; j < r.trail.length; j++) {
            const p0 = r.trail[j - 1];
            const p1 = r.trail[j];
            const ratio = j / r.trail.length;
            ctx.strokeStyle = `rgba(${r.rgb}, ${ratio * 0.72})`;
            ctx.lineWidth = 0.8 + ratio * 1.15;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        // Luminous rocket head aura + crisp core
        const aura = ctx.createRadialGradient(x, y, 0, x, y, 9);
        aura.addColorStop(0, `rgba(${r.rgb}, 0.45)`);
        aura.addColorStop(1, `rgba(${r.rgb}, 0)`);
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle =
          surfaceToneRef.current === 'light'
            ? `rgba(${r.rgb}, 0.98)`
            : 'rgba(255, 250, 240, 0.98)';
        ctx.beginPath();
        ctx.arc(x, y, r.isGrand ? 2.1 : 1.75, 0, Math.PI * 2);
        ctx.fill();

        if (p >= 1) {
          detonateAt(r.targetX, r.targetY, r.rgb, r.isGrand, now);
          rockets.splice(i, 1);
        }
      }

      for (let i = blooms.length - 1; i >= 0; i--) {
        const b = blooms[i];
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius);
        grad.addColorStop(0, `rgba(${b.rgb}, ${b.alpha})`);
        grad.addColorStop(1, `rgba(${b.rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();

        if (b.isReducedCue) {
          ctx.fillStyle = `rgba(${b.rgb}, ${Math.min(0.92, b.alpha * 2.2)})`;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        b.alpha -= b.decay * dtFactor;
        if (b.alpha <= 0.008) {
          blooms.splice(i, 1);
        }
      }

      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.radius += 1.65 * dtFactor;
        ring.alpha -= 0.0075 * dtFactor;
        if (ring.alpha <= 0.01 || ring.radius >= ring.maxRadius) {
          rings.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${ring.rgb}, ${ring.alpha})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      const timeSec = now * 0.001;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (!p.isSecondary) {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 9) p.trail.shift();
        }

        const drag = Math.pow(p.drag, dtFactor);
        p.vx *= drag;
        p.vy = p.vy * drag + p.gravity * dtFactor;
        p.x += p.vx * dtFactor;
        p.y += p.vy * dtFactor;
        p.alpha -= p.decay * dtFactor;

        if (p.alpha <= 0.012 || p.y > height + 36) {
          particles.splice(i, 1);
          continue;
        }

        const twinkle = p.isSecondary
          ? 0.56 + 0.44 * Math.sin(timeSec * 14 + p.twinklePhase)
          : 1;
        const drawAlpha = Math.max(0, p.alpha * twinkle);

        if (p.trail.length > 1) {
          for (let j = 1; j < p.trail.length; j++) {
            const p0 = p.trail[j - 1];
            const p1 = p.trail[j];
            const ratio = j / p.trail.length;
            ctx.strokeStyle = `rgba(${p.rgb}, ${ratio * drawAlpha * 0.6})`;
            ctx.lineWidth = Math.max(0.75, p.size * 0.72);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = `rgba(${p.rgb}, ${drawAlpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (
        rockets.length > 0 ||
        particles.length > 0 ||
        blooms.length > 0 ||
        rings.length > 0 ||
        delayedBursts.length > 0
      ) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        rafId = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const ensureRunning = () => {
      if (rafId === 0) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(frame);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const target = event.target as Element | null;
      if (target?.closest(INTERACTIVE_SELECTOR)) return;

      pointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
        time: performance.now(),
      });
    };

    const onPointerUp = (event: PointerEvent) => {
      const start = pointers.get(event.pointerId);
      pointers.delete(event.pointerId);
      if (!start) return;

      const dist = Math.hypot(event.clientX - start.x, event.clientY - start.y);
      const elapsed = performance.now() - start.time;
      if (dist <= 12 && elapsed <= 500) {
        if (nextTapGrandRef.current) {
          launchTo(event.clientX, event.clientY, true);
          window.setTimeout(() => {
            const leftX = Math.max(48, Math.min(width - 48, event.clientX - Math.min(96, width * 0.22)));
            const leftY = Math.max(84, event.clientY - 36);
            launchTo(leftX, leftY, true);
          }, 220);
          window.setTimeout(() => {
            const rightX = Math.max(48, Math.min(width - 48, event.clientX + Math.min(96, width * 0.22)));
            const rightY = Math.max(78, event.clientY - 48);
            launchTo(rightX, rightY, true);
          }, 430);
          onTapLaunchRef.current?.();
        } else {
          launchTo(event.clientX, event.clientY);
        }
      }
    };

    const onPointerCancel = (event: PointerEvent) => {
      pointers.delete(event.pointerId);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerCancel, { passive: true });

    return () => {
      for (const id of pendingTimers) {
        window.clearTimeout(id);
      }
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      ctx.clearRect(0, 0, width, height);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="touch-fireworks-canvas"
    />
  );
}

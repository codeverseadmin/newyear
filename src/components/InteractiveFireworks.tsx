import { useEffect, useRef } from 'react';

interface Rocket {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  vx0: number;
  vy0: number;
  gravity: number;
  age: number;
  duration: number;
  rgb: string;
  trail: Array<{ x: number; y: number }>;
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

interface InteractiveFireworksProps {
  surfaceTone: 'dark' | 'twilight' | 'light';
  reducedMotion: boolean;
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

const MAX_ROCKETS = 6;
const MAX_PARTICLES = 420;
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
}: InteractiveFireworksProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const surfaceToneRef = useRef(surfaceTone);
  const reducedMotionRef = useRef(reducedMotion);

  surfaceToneRef.current = surfaceTone;
  reducedMotionRef.current = reducedMotion;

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
    const pointers = new Map<number, { x: number; y: number; time: number }>();

    let rafId = 0;
    let lastTs = performance.now();

    const activePalette = () =>
      surfaceToneRef.current === 'light' ? LIGHT_PALETTE : DARK_PALETTE;

    const enforceParticleBudget = (incomingCount: number) => {
      const overflow = particles.length + incomingCount - MAX_PARTICLES;
      if (overflow > 0) {
        particles.splice(0, Math.min(overflow, particles.length));
      }
    };

    const spawnExhaust = (x: number, y: number, rgb: string) => {
      if (particles.length >= MAX_PARTICLES) return;
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.4 + Math.random() * 0.55,
        alpha: 0.62,
        decay: 0.032 + Math.random() * 0.018,
        drag: 0.94,
        gravity: 0.015,
        rgb,
        size: 0.85,
        isSecondary: true,
        twinklePhase: Math.random() * Math.PI * 2,
        trail: [],
      });
    };

    const detonateAt = (x: number, y: number, primaryRgb: string) => {
      const palette = activePalette();
      const scale = Math.min(1.25, Math.max(0.78, Math.min(width, height) / 480));

      blooms.push({
        x,
        y,
        radius: Math.min(58, Math.max(36, width * 0.11)),
        alpha: surfaceToneRef.current === 'light' ? 0.2 : 0.28,
        decay: 0.014,
        rgb: primaryRgb,
      });

      const primaryCount = 52;
      const secondaryCount = 24;
      enforceParticleBudget(primaryCount + secondaryCount);

      for (let i = 0; i < primaryCount; i++) {
        const angle = (i / primaryCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        const shellLayer = 0.55 + Math.random() * 0.55;
        const speed = (2.15 + Math.random() * 2.15) * scale * shellLayer;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          alpha: 0.98,
          decay: 0.0068 + Math.random() * 0.0046,
          drag: 0.966,
          gravity: 0.028,
          rgb: pickPaletteColor(palette, primaryRgb),
          size: 1.1 + Math.random() * 0.75,
          isSecondary: false,
          twinklePhase: Math.random() * Math.PI * 2,
          trail: [],
        });
      }

      for (let i = 0; i < secondaryCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.75 + Math.random() * 1.45) * scale;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.15,
          alpha: 0.9,
          decay: 0.009 + Math.random() * 0.006,
          drag: 0.954,
          gravity: 0.02,
          rgb: i % 3 === 0 ? palette[3] : palette[1],
          size: 0.8 + Math.random() * 0.45,
          isSecondary: true,
          twinklePhase: Math.random() * Math.PI * 2,
          trail: [],
        });
      }
    };

    const launchTo = (targetX: number, targetY: number) => {
      const palette = activePalette();
      const rgb = palette[Math.floor(Math.random() * palette.length)];

      if (reducedMotionRef.current) {
        blooms.push({
          x: targetX,
          y: targetY,
          radius: 28,
          alpha: 0.36,
          decay: 0.014,
          rgb,
          isReducedCue: true,
        });
        ensureRunning();
        return;
      }

      if (rockets.length >= MAX_ROCKETS) {
        rockets.shift();
      }

      const startY = height + 14;
      const lateralDrift = (Math.random() - 0.5) * Math.min(76, width * 0.14);
      const startX = Math.max(20, Math.min(width - 20, targetX + lateralDrift));
      const dy = Math.max(24, startY - targetY);
      const duration = Math.min(44, Math.max(22, Math.round(dy / 16)));
      const gravity = 0.14;
      const vx0 = (targetX - startX) / duration;
      const vy0 = -(dy / duration) - 0.5 * gravity * duration;

      rockets.push({
        startX,
        startY,
        targetX,
        targetY,
        vx0,
        vy0,
        gravity,
        age: 0,
        duration,
        rgb,
        trail: [],
      });

      ensureRunning();
    };

    const frame = (now: number) => {
      const dtFactor = Math.min(2.2, Math.max(0.4, (now - lastTs) / 16.667));
      lastTs = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.age += dtFactor;

        const t = Math.min(r.age, r.duration);
        const x = r.startX + r.vx0 * t;
        const y = r.startY + r.vy0 * t + 0.5 * r.gravity * t * t;

        r.trail.push({ x, y });
        if (r.trail.length > 12) r.trail.shift();

        if (Math.random() < 0.72) {
          spawnExhaust(x, y, r.rgb);
        }

        if (r.trail.length > 1) {
          for (let j = 1; j < r.trail.length; j++) {
            const p0 = r.trail[j - 1];
            const p1 = r.trail[j];
            const segAlpha = (j / r.trail.length) * 0.65;
            ctx.strokeStyle = `rgba(${r.rgb}, ${segAlpha})`;
            ctx.lineWidth = 1.45;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle =
          surfaceToneRef.current === 'light'
            ? `rgba(${r.rgb}, 0.95)`
            : 'rgba(255, 250, 240, 0.95)';
        ctx.beginPath();
        ctx.arc(x, y, 1.75, 0, Math.PI * 2);
        ctx.fill();

        if (r.age >= r.duration) {
          detonateAt(r.targetX, r.targetY, r.rgb);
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
          ctx.fillStyle = `rgba(${b.rgb}, ${Math.min(0.9, b.alpha * 2.2)})`;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 2, 0, Math.PI * 2);
          ctx.fill();
        }

        b.alpha -= b.decay * dtFactor;
        if (b.alpha <= 0.008) {
          blooms.splice(i, 1);
        }
      }

      const timeSec = now * 0.001;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (!p.isSecondary) {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 8) p.trail.shift();
        }

        const drag = Math.pow(p.drag, dtFactor);
        p.vx *= drag;
        p.vy = p.vy * drag + p.gravity * dtFactor;
        p.x += p.vx * dtFactor;
        p.y += p.vy * dtFactor;
        p.alpha -= p.decay * dtFactor;

        if (p.alpha <= 0.012 || p.y > height + 32) {
          particles.splice(i, 1);
          continue;
        }

        const twinkle = p.isSecondary
          ? 0.58 + 0.42 * Math.sin(timeSec * 14 + p.twinklePhase)
          : 1;
        const drawAlpha = Math.max(0, p.alpha * twinkle);

        if (p.trail.length > 1) {
          for (let j = 1; j < p.trail.length; j++) {
            const p0 = p.trail[j - 1];
            const p1 = p.trail[j];
            const tailAlpha = (j / p.trail.length) * drawAlpha * 0.58;
            ctx.strokeStyle = `rgba(${p.rgb}, ${tailAlpha})`;
            ctx.lineWidth = 1.25;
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

      if (rockets.length > 0 || particles.length > 0 || blooms.length > 0) {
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
      if (dist <= 12 && elapsed <= 450) {
        launchTo(event.clientX, event.clientY);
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

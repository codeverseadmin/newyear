import { useEffect, useRef } from 'react';

interface Star {
  nx: number;
  ny: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
  driftX: number;
  driftY: number;
  rgb: string;
  hasHalo: boolean;
}

interface DustParticle {
  nx: number;
  ny: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  maxAlpha: number;
  rgb: string;
}

interface StarFieldProps {
  brightened?: boolean;
  dustActive?: boolean;
  reducedMotion: boolean;
}

const STAR_PALETTE = [
  { rgb: '255, 250, 240', weight: 0.62 }, // Warm ivory
  { rgb: '184, 195, 216', weight: 0.26 }, // Muted lavender
  { rgb: '242, 215, 154', weight: 0.12 }, // Champagne gold
];

function pickStarColor(): string {
  const r = Math.random();
  let acc = 0;
  for (const item of STAR_PALETTE) {
    acc += item.weight;
    if (r <= acc) return item.rgb;
  }
  return STAR_PALETTE[0].rgb;
}

function createStars(count: number): Star[] {
  return Array.from({ length: count }, () => {
    const isBright = Math.random() < 0.09;
    return {
      nx: Math.random(),
      ny: Math.random(),
      radius: isBright ? 1.05 + Math.random() * 0.5 : 0.42 + Math.random() * 0.7,
      baseAlpha: isBright ? 0.42 + Math.random() * 0.28 : 0.16 + Math.random() * 0.34,
      twinkleSpeed: 0.35 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.0000035,
      driftY: -0.0000025 - Math.random() * 0.0000045,
      rgb: pickStarColor(),
      hasHalo: isBright,
    };
  });
}

function createDust(count: number): DustParticle[] {
  return Array.from({ length: count }, () => ({
    nx: Math.random(),
    ny: Math.random(),
    radius: 0.8 + Math.random() * 1.1,
    speedY: 0.000028 + Math.random() * 0.000032,
    swayAmp: 0.004 + Math.random() * 0.007,
    swaySpeed: 0.4 + Math.random() * 0.6,
    phase: Math.random() * Math.PI * 2,
    maxAlpha: 0.18 + Math.random() * 0.34,
    rgb: Math.random() < 0.72 ? '242, 215, 154' : '255, 250, 240',
  }));
}

export function StarField({
  brightened = false,
  dustActive = false,
  reducedMotion,
}: StarFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const brightenedRef = useRef(brightened);
  const dustActiveRef = useRef(dustActive);
  const illuminationRef = useRef(brightened ? 1 : 0);
  const dustFadeRef = useRef(dustActive ? 1 : 0);

  brightenedRef.current = brightened;
  dustActiveRef.current = dustActive;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const stars = createStars(width < 640 ? 96 : 145);
    const dust = createDust(width < 640 ? 22 : 30);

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

    const drawFrame = (timeSec: number, dtMs: number) => {
      ctx.clearRect(0, 0, width, height);

      const targetIllum = brightenedRef.current ? 1 : 0;
      illuminationRef.current += (targetIllum - illuminationRef.current) * Math.min(1, dtMs * 0.0022);

      const targetDust = dustActiveRef.current ? 1 : 0;
      dustFadeRef.current += (targetDust - dustFadeRef.current) * Math.min(1, dtMs * 0.0018);

      const illum = illuminationRef.current;

      for (const star of stars) {
        if (!reducedMotion) {
          star.nx = (star.nx + star.driftX * dtMs + 1) % 1;
          star.ny = (star.ny + star.driftY * dtMs + 1) % 1;
        }

        const twinkle = reducedMotion
          ? 0.85
          : 0.68 + 0.32 * Math.sin(timeSec * star.twinkleSpeed + star.phase);
        const alpha = Math.min(0.95, star.baseAlpha * twinkle * (1 + illum * 0.38));

        const x = star.nx * width;
        const y = star.ny * height;

        if (star.hasHalo) {
          const haloRadius = star.radius * (2.6 + illum * 0.9);
          const grad = ctx.createRadialGradient(x, y, 0, x, y, haloRadius);
          grad.addColorStop(0, `rgba(${star.rgb}, ${alpha * 0.55})`);
          grad.addColorStop(1, `rgba(${star.rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${star.rgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (dustFadeRef.current > 0.01 && !reducedMotion) {
        for (const p of dust) {
          p.ny -= p.speedY * dtMs;
          if (p.ny < -0.04) {
            p.ny = 1.04;
            p.nx = Math.random();
          }

          const edgeFade = Math.min(1, p.ny * 4, (1 - p.ny) * 4);
          const alpha = Math.max(0, p.maxAlpha * edgeFade * dustFadeRef.current);
          if (alpha < 0.01) continue;

          const swayX = Math.sin(timeSec * p.swaySpeed + p.phase) * p.swayAmp;
          const px = (p.nx + swayX) * width;
          const py = p.ny * height;

          ctx.fillStyle = `rgba(${p.rgb}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    if (reducedMotion) {
      drawFrame(0, 16);
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      if (document.visibilityState === 'hidden') {
        lastTs = now;
        rafId = window.requestAnimationFrame(loop);
        return;
      }

      const dtMs = Math.min(64, Math.max(1, now - lastTs));
      lastTs = now;
      drawFrame(now * 0.001, dtMs);
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="starfield-canvas"
    />
  );
}

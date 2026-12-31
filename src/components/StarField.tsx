import { useEffect, useRef } from 'react';

interface Star {
  nx: number;
  ny: number;
  depth: number;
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

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  duration: number;
  tailLength: number;
}

interface ConstellationDef {
  points: Array<[number, number]>;
  edges: Array<[number, number]>;
  phaseOffset: number;
}

interface StarFieldProps {
  brightened?: boolean;
  dustActive?: boolean;
  constellationLit?: boolean;
  mode?: 'universe' | 'midnight';
  reducedMotion: boolean;
}

const STAR_PALETTE = [
  { rgb: '255, 250, 240', weight: 0.62 }, // Warm ivory
  { rgb: '184, 195, 216', weight: 0.26 }, // Muted lavender
  { rgb: '242, 215, 154', weight: 0.12 }, // Champagne gold
];

const CONSTELLATIONS: ConstellationDef[] = [
  {
    points: [
      [0.09, 0.19],
      [0.15, 0.15],
      [0.21, 0.21],
      [0.17, 0.28],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
    phaseOffset: 0,
  },
  {
    points: [
      [0.79, 0.19],
      [0.85, 0.16],
      [0.91, 0.22],
      [0.88, 0.3],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
    phaseOffset: 2.4,
  },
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
    const depth = 0.28 + Math.random() * 0.72;
    const isBright = Math.random() < 0.1;
    return {
      nx: Math.random(),
      ny: Math.random(),
      depth,
      radius: isBright
        ? (1.0 + Math.random() * 0.55) * (0.75 + depth * 0.3)
        : (0.4 + Math.random() * 0.65) * (0.7 + depth * 0.35),
      baseAlpha: isBright ? 0.42 + Math.random() * 0.3 : 0.15 + Math.random() * 0.34,
      twinkleSpeed: 0.32 + Math.random() * 0.88,
      phase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.000003 * depth,
      driftY: (-0.0000022 - Math.random() * 0.0000042) * depth,
      rgb: pickStarColor(),
      hasHalo: isBright,
    };
  });
}

function createDust(count: number): DustParticle[] {
  return Array.from({ length: count }, () => ({
    nx: Math.random(),
    ny: Math.random(),
    radius: 0.75 + Math.random() * 1.1,
    speedY: 0.000024 + Math.random() * 0.000028,
    swayAmp: 0.004 + Math.random() * 0.006,
    swaySpeed: 0.38 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
    maxAlpha: 0.15 + Math.random() * 0.28,
    rgb: Math.random() < 0.72 ? '242, 215, 154' : '255, 250, 240',
  }));
}

export function StarField({
  brightened = false,
  dustActive = false,
  constellationLit = false,
  mode = 'universe',
  reducedMotion,
}: StarFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const brightenedRef = useRef(brightened);
  const dustActiveRef = useRef(dustActive);
  const constellationLitRef = useRef(constellationLit);
  const modeRef = useRef(mode);
  const illuminationRef = useRef(brightened ? 1 : 0);
  const dustFadeRef = useRef(dustActive ? 1 : 0);
  const constellationBoostRef = useRef(constellationLit ? 1 : 0);
  const midnightMixRef = useRef(mode === 'midnight' ? 1 : 0);

  brightenedRef.current = brightened;
  dustActiveRef.current = dustActive;
  constellationLitRef.current = constellationLit;
  modeRef.current = mode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const stars = createStars(width < 640 ? 94 : 142);
    const dust = createDust(width < 640 ? 20 : 28);
    let shootingStar: ShootingStar | null = null;
    let nextShootingStarSec = 7 + Math.random() * 6;

    // Ultra-restrained parallax state
    let targetPx = 0;
    let targetPy = 0;
    let curPx = 0;
    let curPy = 0;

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

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType !== 'mouse') return;
      targetPx = ((e.clientX / Math.max(1, width)) - 0.5) * -8;
      targetPy = ((e.clientY / Math.max(1, height)) - 0.5) * -6;
    };

    const onScroll = () => {
      if (reducedMotion) return;
      const scrollRatio = Math.min(1, window.scrollY / Math.max(1, height));
      targetPy = scrollRatio * -10;
    };

    resize();

    const drawFrame = (timeSec: number, dtMs: number) => {
      ctx.clearRect(0, 0, width, height);

      const targetIllum = brightenedRef.current ? 1 : 0;
      illuminationRef.current += (targetIllum - illuminationRef.current) * Math.min(1, dtMs * 0.0022);

      const targetDust = dustActiveRef.current ? 1 : 0;
      dustFadeRef.current += (targetDust - dustFadeRef.current) * Math.min(1, dtMs * 0.0018);

      const targetConst = constellationLitRef.current ? 1 : 0;
      constellationBoostRef.current +=
        (targetConst - constellationBoostRef.current) * Math.min(1, dtMs * 0.0025);

      const targetMidnight = modeRef.current === 'midnight' ? 1 : 0;
      midnightMixRef.current +=
        (targetMidnight - midnightMixRef.current) * Math.min(1, dtMs * 0.0028);

      if (!reducedMotion) {
        curPx += (targetPx - curPx) * Math.min(1, dtMs * 0.004);
        curPy += (targetPy - curPy) * Math.min(1, dtMs * 0.004);
      }

      const illum = illuminationRef.current;
      const constBoost = constellationBoostRef.current;
      const midnightMix = midnightMixRef.current;

      // Soft breathing atmospheric zenith glow
      if (!reducedMotion) {
        const breath = 0.04 + 0.025 * Math.sin(timeSec * 0.42);
        const atmo = ctx.createRadialGradient(
          width * 0.5 + curPx * 0.4,
          height * 0.28 + curPy * 0.4,
          0,
          width * 0.5,
          height * 0.3,
          Math.max(width, height) * 0.55,
        );
        const glowRgb = midnightMix > 0.4 ? '216, 180, 106' : '38, 62, 108';
        const glowAlpha =
          midnightMix > 0.4
            ? (0.018 + 0.012 * Math.sin(timeSec * 0.34)) * midnightMix
            : breath + illum * 0.06;
        atmo.addColorStop(0, `rgba(${glowRgb}, ${glowAlpha})`);
        atmo.addColorStop(1, 'rgba(5, 5, 5, 0)');
        ctx.fillStyle = atmo;
        ctx.fillRect(0, 0, width, height);
      }

      // Subtle aurora silk veil & celestial rings in Midnight mode
      if (midnightMix > 0.04) {
        const drift = reducedMotion ? 0 : Math.sin(timeSec * 0.22) * width * 0.08;
        const aurora = ctx.createLinearGradient(
          width * 0.1 + drift,
          height * 0.04,
          width * 0.9 - drift,
          height * 0.48,
        );
        aurora.addColorStop(0, 'rgba(199, 203, 212, 0)');
        aurora.addColorStop(0.32, `rgba(199, 203, 212, ${0.032 * midnightMix})`);
        aurora.addColorStop(0.62, `rgba(216, 180, 106, ${0.036 * midnightMix})`);
        aurora.addColorStop(1, 'rgba(11, 11, 18, 0)');
        ctx.fillStyle = aurora;
        ctx.fillRect(0, 0, width, height * 0.65);

        const cx = width * 0.5 + curPx * 0.35;
        const cy = height * 0.42 + curPy * 0.35;
        const minSide = Math.min(width, height);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(reducedMotion ? 0.18 : 0.18 + timeSec * 0.015);
        ctx.strokeStyle = `rgba(216, 180, 106, ${0.055 * midnightMix})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, minSide * 0.44, minSide * 0.2, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(199, 203, 212, ${0.04 * midnightMix})`;
        ctx.rotate(-0.42);
        ctx.beginPath();
        ctx.ellipse(0, 0, minSide * 0.58, minSide * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Subtle constellation formations
      for (const constellation of CONSTELLATIONS) {
        const wave = reducedMotion
          ? 0.06
          : 0.04 + 0.035 * Math.sin(timeSec * 0.35 + constellation.phaseOffset);
        const lineAlpha = Math.min(0.22, wave + constBoost * 0.09);
        const nodeAlpha = Math.min(0.68, lineAlpha * 3.4);

        ctx.strokeStyle =
          constBoost > 0.25
            ? `rgba(242, 215, 154, ${lineAlpha})`
            : `rgba(184, 195, 216, ${lineAlpha})`;
        ctx.lineWidth = 0.7;

        for (const [a, b] of constellation.edges) {
          const [ax, ay] = constellation.points[a];
          const [bx, by] = constellation.points[b];
          ctx.beginPath();
          ctx.moveTo(ax * width + curPx * 0.5, ay * height + curPy * 0.5);
          ctx.lineTo(bx * width + curPx * 0.5, by * height + curPy * 0.5);
          ctx.stroke();
        }

        ctx.fillStyle =
          constBoost > 0.25
            ? `rgba(242, 215, 154, ${nodeAlpha})`
            : `rgba(255, 250, 240, ${nodeAlpha})`;
        for (const [px, py] of constellation.points) {
          ctx.beginPath();
          ctx.arc(px * width + curPx * 0.5, py * height + curPy * 0.5, 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Multi-depth twinkling stars
      for (const star of stars) {
        if (!reducedMotion) {
          star.nx = (star.nx + star.driftX * dtMs + 1) % 1;
          star.ny = (star.ny + star.driftY * dtMs + 1) % 1;
        }

        const twinkle = reducedMotion
          ? 0.85
          : 0.66 + 0.34 * Math.sin(timeSec * star.twinkleSpeed + star.phase);
        const alpha = Math.min(0.92, star.baseAlpha * twinkle * (1 + illum * 0.36));

        const x = star.nx * width + curPx * star.depth;
        const y = star.ny * height + curPy * star.depth;

        if (star.hasHalo) {
          const haloRadius = star.radius * (2.6 + illum * 0.9);
          const grad = ctx.createRadialGradient(x, y, 0, x, y, haloRadius);
          grad.addColorStop(0, `rgba(${star.rgb}, ${alpha * 0.52})`);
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

      // Occasional quiet shooting star
      if (!reducedMotion) {
        if (!shootingStar && timeSec >= nextShootingStarSec) {
          const fromLeft = Math.random() < 0.55;
          shootingStar = {
            x: fromLeft ? width * (0.12 + Math.random() * 0.35) : width * (0.55 + Math.random() * 0.3),
            y: height * (0.08 + Math.random() * 0.22),
            vx: fromLeft ? 4.2 + Math.random() * 1.4 : -(4.2 + Math.random() * 1.4),
            vy: 1.9 + Math.random() * 0.9,
            age: 0,
            duration: 0.82,
            tailLength: 52,
          };
          nextShootingStarSec = timeSec + 10 + Math.random() * 7;
        }

        if (shootingStar) {
          const dtSec = dtMs * 0.001;
          shootingStar.age += dtSec;
          shootingStar.x += shootingStar.vx * (dtMs / 16.667);
          shootingStar.y += shootingStar.vy * (dtMs / 16.667);

          const life = shootingStar.age / shootingStar.duration;
          if (life >= 1) {
            shootingStar = null;
          } else {
            const fade = Math.sin(life * Math.PI);
            const mag = Math.hypot(shootingStar.vx, shootingStar.vy) || 1;
            const tailX = shootingStar.x - (shootingStar.vx / mag) * shootingStar.tailLength;
            const tailY = shootingStar.y - (shootingStar.vy / mag) * shootingStar.tailLength;

            const grad = ctx.createLinearGradient(tailX, tailY, shootingStar.x, shootingStar.y);
            grad.addColorStop(0, 'rgba(242, 215, 154, 0)');
            grad.addColorStop(0.65, `rgba(242, 215, 154, ${fade * 0.36})`);
            grad.addColorStop(1, `rgba(255, 250, 240, ${fade * 0.85})`);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.25;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.lineTo(shootingStar.x, shootingStar.y);
            ctx.stroke();

            ctx.fillStyle = `rgba(255, 250, 240, ${fade * 0.9})`;
            ctx.beginPath();
            ctx.arc(shootingStar.x, shootingStar.y, 1.35, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Gentle ambient drifting dust
      const ambientDustAlpha = dustFadeRef.current > 0.01 ? dustFadeRef.current : 0.34;
      if (!reducedMotion) {
        for (const p of dust) {
          p.ny -= p.speedY * dtMs;
          if (p.ny < -0.04) {
            p.ny = 1.04;
            p.nx = Math.random();
          }

          const edgeFade = Math.min(1, p.ny * 4, (1 - p.ny) * 4);
          const alpha = Math.max(0, p.maxAlpha * edgeFade * ambientDustAlpha);
          if (alpha < 0.01) continue;

          const swayX = Math.sin(timeSec * p.swaySpeed + p.phase) * p.swayAmp;
          const px = (p.nx + swayX) * width + curPx * 0.65;
          const py = p.ny * height + curPy * 0.65;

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
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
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

import { useEffect, useRef } from 'react';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  rgb: string;
  size: number;
  trail: Array<{ x: number; y: number }>;
}

interface Shell {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  rgb: string;
  sparkCount: number;
  trail: Array<{ x: number; y: number }>;
  burst: boolean;
}

interface Bloom {
  x: number;
  y: number;
  alpha: number;
  radius: number;
  rgb: string;
}

interface FireworksProps {
  active: boolean;
  triggerKey: number;
  reducedMotion: boolean;
}

const FIREWORK_PALETTE = [
  '242, 215, 154', // Champagne gold
  '255, 250, 240', // Warm ivory
  '184, 195, 216', // Muted lavender
];

export function Fireworks({ active, triggerKey, reducedMotion }: FireworksProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const shells: Shell[] = [];
    const sparks: Spark[] = [];
    const blooms: Bloom[] = [];

    const cuePlan = [
      { delay: 350, nx: 0.26, ny: 0.24, sparkCount: 38, rgb: FIREWORK_PALETTE[0] },
      { delay: 1200, nx: 0.74, ny: 0.21, sparkCount: 34, rgb: FIREWORK_PALETTE[2] },
      { delay: 2050, nx: 0.5, ny: 0.17, sparkCount: 44, rgb: FIREWORK_PALETTE[0] },
    ];

    const startTime = performance.now();
    const launched = new Set<number>();

    const launchShell = (nx: number, ny: number, sparkCount: number, rgb: string) => {
      const targetX = width * nx;
      const targetY = height * ny;
      const startY = targetY + Math.min(165, height * 0.22);
      shells.push({
        x: targetX,
        y: startY,
        targetY,
        vy: -4.1,
        rgb,
        sparkCount,
        trail: [],
        burst: false,
      });
    };

    const detonate = (shell: Shell) => {
      blooms.push({
        x: shell.x,
        y: shell.y,
        alpha: 0.24,
        radius: Math.min(44, width * 0.1),
        rgb: shell.rgb,
      });

      const scale = Math.min(1.08, Math.max(0.76, width / 420));
      for (let i = 0; i < shell.sparkCount; i++) {
        const angle = (i / shell.sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
        const speed = (1.35 + Math.random() * 1.75) * scale;
        const sparkRgb =
          Math.random() < 0.35 ? FIREWORK_PALETTE[1] : shell.rgb;
        sparks.push({
          x: shell.x,
          y: shell.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.2,
          alpha: 0.98,
          decay: 0.0062 + Math.random() * 0.0042,
          rgb: sparkRgb,
          size: 1.05 + Math.random() * 0.65,
          trail: [],
        });
      }

      // Inner delicate champagne filament ring
      for (let i = 0; i < 14; i++) {
        const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.2;
        const speed = (0.65 + Math.random() * 0.55) * scale;
        sparks.push({
          x: shell.x,
          y: shell.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.12,
          alpha: 0.9,
          decay: 0.0075 + Math.random() * 0.004,
          rgb: FIREWORK_PALETTE[1],
          size: 0.85,
          trail: [],
        });
      }
    };

    let rafId = 0;
    let lastTs = performance.now();

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const dtFactor = Math.min(2.2, Math.max(0.4, (now - lastTs) / 16.667));
      lastTs = now;

      ctx.clearRect(0, 0, width, height);

      cuePlan.forEach((cue, index) => {
        if (!launched.has(index) && elapsed >= cue.delay) {
          launched.add(index);
          launchShell(cue.nx, cue.ny, cue.sparkCount, cue.rgb);
        }
      });

      for (let i = shells.length - 1; i >= 0; i--) {
        const shell = shells[i];
        shell.trail.push({ x: shell.x, y: shell.y });
        if (shell.trail.length > 7) shell.trail.shift();

        shell.y += shell.vy * dtFactor;
        shell.vy *= Math.pow(0.985, dtFactor);

        if (shell.trail.length > 1) {
          for (let j = 1; j < shell.trail.length; j++) {
            const p0 = shell.trail[j - 1];
            const p1 = shell.trail[j];
            const segAlpha = (j / shell.trail.length) * 0.38;
            ctx.strokeStyle = `rgba(${shell.rgb}, ${segAlpha})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = `rgba(255, 250, 240, 0.85)`;
        ctx.beginPath();
        ctx.arc(shell.x, shell.y, 1.3, 0, Math.PI * 2);
        ctx.fill();

        if (shell.y <= shell.targetY || shell.vy > -0.75) {
          detonate(shell);
          shells.splice(i, 1);
        }
      }

      for (let i = blooms.length - 1; i >= 0; i--) {
        const bloom = blooms[i];
        const grad = ctx.createRadialGradient(
          bloom.x,
          bloom.y,
          0,
          bloom.x,
          bloom.y,
          bloom.radius,
        );
        grad.addColorStop(0, `rgba(${bloom.rgb}, ${bloom.alpha})`);
        grad.addColorStop(1, `rgba(${bloom.rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(bloom.x, bloom.y, bloom.radius, 0, Math.PI * 2);
        ctx.fill();

        bloom.alpha -= 0.012 * dtFactor;
        if (bloom.alpha <= 0) blooms.splice(i, 1);
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 9) s.trail.shift();

        const drag = Math.pow(0.968, dtFactor);
        s.vx *= drag;
        s.vy = s.vy * drag + 0.021 * dtFactor;
        s.x += s.vx * dtFactor;
        s.y += s.vy * dtFactor;
        s.alpha -= s.decay * dtFactor;

        if (s.alpha <= 0.01) {
          sparks.splice(i, 1);
          continue;
        }

        if (s.trail.length > 1) {
          for (let j = 1; j < s.trail.length; j++) {
            const p0 = s.trail[j - 1];
            const p1 = s.trail[j];
            const tailAlpha = (j / s.trail.length) * s.alpha * 0.62;
            ctx.strokeStyle = `rgba(${s.rgb}, ${tailAlpha})`;
            ctx.lineWidth = 1.25;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = `rgba(${s.rgb}, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      const allLaunched = launched.size === cuePlan.length;
      if (!allLaunched || shells.length > 0 || sparks.length > 0 || blooms.length > 0) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active, triggerKey, reducedMotion]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fireworks-canvas"
    />
  );
}

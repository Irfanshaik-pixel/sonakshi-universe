import { useEffect, useRef } from 'react';

interface AmbientNode {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  vy: number;
  vx: number;
  tint: string;
  isFirefly: boolean;
}

interface TrailPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  alpha: number;
  life: number;
  maxLife: number;
  tint: string;
}

const TINTS = ['#F2B8C6', '#E6C79C', '#CBB6E8', '#F7F1EB', '#B8D8EE'];

/**
 * Interactive 60fps 2D Storybook Canvas:
 * - Softly twinkling starlight & warm drifting fireflies
 * - Gentle cursor & touch-move trail of illustrated petals and micro-sparkles
 */
export function StorybookCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mq.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastSpawn = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ambientCount = Math.min(54, Math.max(22, Math.floor((width * height) / 32000)));
    const ambients: AmbientNode[] = Array.from({ length: ambientCount }, (_, idx) => {
      const isFirefly = idx % 4 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isFirefly ? 1.5 + Math.random() * 1.4 : 0.7 + Math.random() * 1.2,
        baseAlpha: isFirefly ? 0.32 + Math.random() * 0.45 : 0.16 + Math.random() * 0.36,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.3,
        vy: isFirefly ? -(0.12 + Math.random() * 0.22) : -(0.04 + Math.random() * 0.1),
        vx: (Math.random() - 0.5) * (isFirefly ? 0.22 : 0.06),
        tint: isFirefly ? '#E6C79C' : TINTS[idx % TINTS.length],
        isFirefly,
      };
    });

    const trail: TrailPetal[] = [];

    const spawnTrail = (clientX: number, clientY: number) => {
      if (reducedMotion) return;
      const now = performance.now();
      if (now - lastSpawn < 32) return;
      lastSpawn = now;

      if (trail.length > 48) {
        trail.splice(0, trail.length - 48);
      }

      const count = width < 768 ? 1 : 2;
      for (let i = 0; i < count; i++) {
        trail.push({
          x: clientX + (Math.random() - 0.5) * 10,
          y: clientY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 0.65,
          vy: 0.35 + Math.random() * 0.75,
          size: 4.5 + Math.random() * 4.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.05,
          alpha: 0.85,
          life: 0,
          maxLife: 52 + Math.random() * 28,
          tint: TINTS[Math.floor(Math.random() * 4)],
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      spawnTrail(e.clientX, e.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        spawnTrail(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) {
        spawnTrail(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onMotionPrefChange = () => {
      reducedMotion = mq.matches;
      if (reducedMotion) trail.length = 0;
    };

    const drawPetalShape = (p: TrailPetal) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.tint;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = (timeMs: number) => {
      const t = timeMs / 1000;
      ctx.clearRect(0, 0, width, height);

      for (const n of ambients) {
        const pulse = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(t * n.speed + n.phase);
        ctx.globalAlpha = n.baseAlpha * pulse;
        ctx.fillStyle = n.tint;

        if (n.isFirefly) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#E6C79C';
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();

        if (!reducedMotion) {
          n.y += n.vy;
          n.x += n.vx + Math.sin(t * 0.6 + n.phase) * 0.08;
          if (n.y < -12) n.y = height + 12;
          if (n.x < -12) n.x = width + 12;
          if (n.x > width + 12) n.x = -12;
        }
      }
      ctx.shadowBlur = 0;

      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          trail.splice(i, 1);
          continue;
        }
        const progress = p.life / p.maxLife;
        p.x += p.vx + Math.sin(progress * Math.PI * 2) * 0.25;
        p.y += p.vy;
        p.rot += p.vRot;
        p.alpha = (1 - progress) * 0.8;
        drawPetalShape(p);
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    mq.addEventListener('change', onMotionPrefChange);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchstart', onTouchStart);
      mq.removeEventListener('change', onMotionPrefChange);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 20% 10%, rgba(203, 182, 232, 0.08), transparent 65%), radial-gradient(ellipse 75% 50% at 82% 28%, rgba(242, 184, 198, 0.07), transparent 60%), radial-gradient(ellipse 70% 50% at 50% 88%, rgba(184, 216, 238, 0.05), transparent 65%)',
        }}
      />
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

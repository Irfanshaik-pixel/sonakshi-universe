import { useEffect, useRef } from 'react';

interface StarNode {
  x: number;
  y: number;
  r: number;
  alpha: number;
  vy: number;
  vx: number;
  tint: string;
}

/**
 * Subtle 60fps starlight and soft petal-dust atmospheric field.
 * Automatically disables animation when prefers-reduced-motion is active.
 */
export function AtmosphericBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tints = ['#F7F1EB', '#E6C79C', '#F2B8C6', '#CBB6E8', '#B8D8EE'];

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = Math.min(48, Math.max(20, Math.floor((width * height) / 36000)));
    const nodes: StarNode[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.4,
      alpha: 0.14 + Math.random() * 0.36,
      vy: -(0.06 + Math.random() * 0.14),
      vx: (Math.random() - 0.5) * 0.08,
      tint: tints[idx % tints.length],
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const n of nodes) {
        ctx.globalAlpha = n.alpha;
        ctx.fillStyle = n.tint;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();

        if (!prefersReducedMotion) {
          n.y += n.vy;
          n.x += n.vx;
          if (n.y < -10) n.y = height + 10;
          if (n.x < -10) n.x = width + 10;
          if (n.x > width + 10) n.x = -10;
        }
      }
      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 18% 12%, rgba(203, 182, 232, 0.09), transparent 65%), radial-gradient(ellipse 70% 50% at 85% 22%, rgba(242, 184, 198, 0.08), transparent 60%), radial-gradient(ellipse 60% 45% at 50% 85%, rgba(184, 216, 238, 0.06), transparent 65%)',
        }}
      />
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

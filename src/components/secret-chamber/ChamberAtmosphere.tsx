import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * Lightweight 60fps floating dust motes & subtle candlelight ember drift
 * for dark gothic chamber screens.
 */
export function ChamberAtmosphere({ intensity = 1 }: { intensity?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize, { passive: true });

    const count = Math.min(48, Math.max(18, Math.floor((width * 0.028) * intensity)));
    const motes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.14 - Math.random() * 0.25,
      alpha: 0.16 + Math.random() * 0.45,
      warm: Math.random() > 0.35,
    }));

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const m of motes) {
        if (!reducedMotion) {
          m.x += m.vx + Math.sin(m.y * 0.015) * 0.12;
          m.y += m.vy;
          if (m.y < -10) {
            m.y = height + 10;
            m.x = Math.random() * width;
          }
          if (m.x < -10) m.x = width + 10;
          if (m.x > width + 10) m.x = -10;
        }
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.warm
          ? `rgba(229, 196, 126, ${m.alpha})`
          : `rgba(196, 132, 138, ${m.alpha * 0.7})`;
        ctx.fill();
      }
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [intensity, reducedMotion]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Deep burgundy & obsidian gothic vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% 25%, rgba(74, 15, 29, 0.45) 0%, rgba(16, 7, 11, 0.92) 60%, #070305 100%)',
        }}
      />
      {/* Subtle flickering sconce glows */}
      <div
        className="absolute -top-24 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-25 animate-pulse"
        style={{ background: '#7B1E2E', animationDuration: '6s' }}
      />
      <div
        className="absolute bottom-10 right-1/5 w-80 h-80 rounded-full blur-3xl opacity-20 animate-pulse"
        style={{ background: '#B48844', animationDuration: '7.5s' }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-80" />
    </div>
  );
}

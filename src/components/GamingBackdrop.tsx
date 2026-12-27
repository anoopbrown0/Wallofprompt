import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  hue: 'violet' | 'cyan' | 'white';
}

export function GamingBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const particles: Particle[] = Array.from({ length: 44 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -(0.00014 + Math.random() * 0.00028),
      size: 1 + (i % 3) * 0.75,
      alpha: 0.16 + Math.random() * 0.34,
      hue: i % 5 === 0 ? 'violet' : i % 7 === 0 ? 'cyan' : 'white',
    }));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const isDark = document.documentElement.classList.contains('dark');
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -0.02) {
            p.y = 1.02;
            p.x = Math.random();
          }
          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;
        }

        const px = p.x * width;
        const py = p.y * height;

        if (isDark) {
          if (p.hue === 'violet') {
            ctx.fillStyle = `rgba(139, 92, 246, ${p.alpha * 1.15})`;
          } else if (p.hue === 'cyan') {
            ctx.fillStyle = `rgba(56, 189, 248, ${p.alpha})`;
          } else {
            ctx.fillStyle = `rgba(226, 232, 240, ${p.alpha * 0.65})`;
          }
        } else {
          if (p.hue === 'violet') {
            ctx.fillStyle = `rgba(104, 66, 255, ${p.alpha * 0.45})`;
          } else if (p.hue === 'cyan') {
            ctx.fillStyle = `rgba(14, 165, 233, ${p.alpha * 0.35})`;
          } else {
            ctx.fillStyle = `rgba(100, 116, 139, ${p.alpha * 0.22})`;
          }
        }

        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    const observer = new MutationObserver(() => {
      if (prefersReducedMotion) draw();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      window.removeEventListener('resize', resize);
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Ambient aurora glow layers (GPU-composited transforms only) */}
      <div className="absolute -top-44 -left-32 w-[620px] h-[620px] rounded-full bg-[radial-gradient(circle,rgba(104,66,255,0.28)_0%,rgba(104,66,255,0.06)_48%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(104,66,255,0.28)_0%,rgba(76,29,149,0.08)_50%,transparent_72%)] opacity-55 dark:opacity-100 animate-aurora-a blur-2xl" />
      <div className="absolute top-[12%] -right-40 w-[680px] h-[680px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.2)_0%,rgba(37,99,235,0.06)_48%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(56,189,248,0.16)_0%,rgba(37,99,235,0.07)_50%,transparent_72%)] opacity-50 dark:opacity-100 animate-aurora-b blur-2xl" />
      <div className="absolute -bottom-56 left-[28%] w-[760px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.18)_0%,rgba(236,72,153,0.05)_48%,transparent_74%)] dark:bg-[radial-gradient(circle,rgba(124,58,237,0.18)_0%,rgba(236,72,153,0.06)_48%,transparent_74%)] opacity-45 dark:opacity-100 animate-aurora-c blur-3xl" />

      {/* Subtle architectural gaming dot-grid texture masked softly toward the edges */}
      <div
        className="absolute inset-0 opacity-[0.42] dark:opacity-[0.26]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)',
          backgroundSize: '30px 30px',
          color: 'var(--grid-dot-color)',
          maskImage:
            'radial-gradient(ellipse 85% 70% at 50% 24%, #000 18%, transparent 82%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 70% at 50% 24%, #000 18%, transparent 82%)',
        }}
      />

      {/* Lightweight ambient particle canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}

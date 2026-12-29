import { useEffect, useRef, useState } from 'react';

interface MagneticSparkStatProps {
  label: string;
  value: string;
  title?: string;
  variant?: 'gold' | 'sky' | 'neutral';
  floatClass?: string;
  className?: string;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

const PALETTE = {
  gold: {
    border: 'border-[#D4AF37]/30',
    glow: 'rgba(212, 175, 55, 0.24)',
    arc: '#F5D373',
    arcCore: '#FFF8DC',
    spark: '#FDE68A',
    valueClass: 'bg-gradient-to-b from-[#FFFDF5] via-[#F7E3A8] to-[#D4AF37] bg-clip-text text-transparent',
    labelClass: 'text-[#E7CFA0]',
    bgClass: 'bg-gradient-to-br from-[#231F19]/92 via-[#1A1815]/92 to-[#131210]/94',
  },
  sky: {
    border: 'border-[#38BDF8]/30',
    glow: 'rgba(56, 189, 248, 0.24)',
    arc: '#7DD3FC',
    arcCore: '#F0F9FF',
    spark: '#BAE6FD',
    valueClass: 'bg-gradient-to-b from-white via-[#E0F2FE] to-[#7DD3FC] bg-clip-text text-transparent',
    labelClass: 'text-[#BAE6FD]',
    bgClass: 'bg-gradient-to-br from-[#0F1E3A]/90 to-[#060B17]/92',
  },
  neutral: {
    border: 'border-white/[0.16]',
    glow: 'rgba(226, 232, 240, 0.18)',
    arc: '#E2E8F0',
    arcCore: '#FFFFFF',
    spark: '#F8FAFC',
    valueClass: 'text-white',
    labelClass: 'text-[#CBD5E1]',
    bgClass: 'bg-gradient-to-br from-[#1B1A19]/90 to-[#11100F]/94',
  },
};

function drawLightningArc(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: number,
  jitter: number,
  color: string,
  coreColor: string,
  alpha: number
) {
  const pts: Array<{ x: number; y: number }> = [{ x: x1, y: y1 }];
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const bx = x1 + (x2 - x1) * t;
    const by = y1 + (y2 - y1) * t;
    const spread = Math.sin(t * Math.PI) * jitter;
    pts.push({
      x: bx + (Math.random() - 0.5) * spread * 2,
      y: by + (Math.random() - 0.5) * spread * 2,
    });
  }
  pts.push({ x: x2, y: y2 });

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = alpha * 0.55;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();

  ctx.globalAlpha = alpha;
  ctx.strokeStyle = coreColor;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();
}

export function MagneticSparkStat({
  label,
  value,
  title,
  variant = 'sky',
  floatClass = 'animate-stat-float',
  className = '',
}: MagneticSparkStatProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const sparksRef = useRef<SparkParticle[]>([]);
  const [tilt, setTilt] = useState({ x: 0, y: 0, active: false });

  const palette = PALETTE[variant];

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const ensureLoop = () => {
    if (rafRef.current !== null) return;
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const tick = () => {
      const canvas = canvasRef.current;
      const card = cardRef.current;
      if (!canvas || !card) {
        rafRef.current = null;
        return;
      }

      const rect = card.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      const ptr = pointerRef.current;

      if (ptr.active) {
        // Subtle magnetic cursor glow
        const grad = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, 92);
        grad.addColorStop(0, palette.glow);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, rect.width, rect.height);

        // Emit fine sparks magnetically orbiting toward cursor
        if (sparksRef.current.length < 22 && Math.random() < 0.72) {
          const edgeAngle = Math.random() * Math.PI * 2;
          const dist = 28 + Math.random() * 52;
          const sx = Math.max(6, Math.min(rect.width - 6, ptr.x + Math.cos(edgeAngle) * dist));
          const sy = Math.max(6, Math.min(rect.height - 6, ptr.y + Math.sin(edgeAngle) * dist));
          sparksRef.current.push({
            x: sx,
            y: sy,
            vx: (ptr.x - sx) * 0.04 + (Math.random() - 0.5) * 0.8,
            vy: (ptr.y - sy) * 0.04 + (Math.random() - 0.5) * 0.8,
            life: 0,
            maxLife: 18 + Math.random() * 18,
            size: 1 + Math.random() * 1.4,
          });
        }

        // Restrained energy arcs from nearest border anchors toward cursor
        const anchors = [
          { x: rect.width * 0.25, y: 0 },
          { x: rect.width * 0.75, y: 0 },
          { x: rect.width * 0.5, y: rect.height },
          { x: 0, y: rect.height * 0.5 },
          { x: rect.width, y: rect.height * 0.5 },
        ];
        anchors
          .map((a) => ({ ...a, d: Math.hypot(a.x - ptr.x, a.y - ptr.y) }))
          .sort((a, b) => a.d - b.d)
          .slice(0, 2)
          .forEach((a, idx) => {
            if (Math.random() < (idx === 0 ? 0.52 : 0.26)) {
              drawLightningArc(
                ctx,
                a.x,
                a.y,
                ptr.x,
                ptr.y,
                6,
                10,
                palette.arc,
                palette.arcCore,
                idx === 0 ? 0.65 : 0.36
              );
            }
          });
      }

      // Update & draw sparks
      const alive: SparkParticle[] = [];
      for (const s of sparksRef.current) {
        s.life += 1;
        if (s.life >= s.maxLife) continue;
        if (ptr.active) {
          s.vx += (ptr.x - s.x) * 0.008;
          s.vy += (ptr.y - s.y) * 0.008;
        }
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.x += s.vx;
        s.y += s.vy;

        const alpha = (1 - s.life / s.maxLife) * 0.85;
        ctx.fillStyle = palette.spark;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        alive.push(s);
      }
      ctx.globalAlpha = 1;
      sparksRef.current = alive;

      if (ptr.active || sparksRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerRef.current = { x, y, active: true };
    const nx = (x / rect.width - 0.5) * 2;
    const ny = (y / rect.height - 0.5) * 2;
    setTilt({ x: nx, y: ny, active: true });
    ensureLoop();
  };

  const handleMouseLeave = () => {
    pointerRef.current.active = false;
    setTilt({ x: 0, y: 0, active: false });
  };

  return (
    <div
      style={{
        transform: tilt.active
          ? `perspective(700px) translate3d(${tilt.x * 5}px, ${tilt.y * 4}px, 0) rotateY(${tilt.x * 4}deg) rotateX(${-tilt.y * 4}deg)`
          : 'perspective(700px) translate3d(0, 0, 0) rotateY(0deg) rotateX(0deg)',
        transition: tilt.active
          ? 'transform 120ms ease-out'
          : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={className}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`${floatClass} relative h-full overflow-hidden rounded-2xl ${palette.bgClass} border ${palette.border} px-3.5 sm:px-5 py-3.5 sm:py-5 backdrop-blur-md shadow-[0_14px_34px_-20px_rgba(0,0,0,0.68)] transition-colors duration-300`}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full"
        />
        <div className="relative z-10">
          <p className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] truncate ${palette.labelClass}`}>
            {label}
          </p>
          <p
            title={title}
            className={`font-display text-[1.75rem] sm:text-[2.65rem] lg:text-[3.1rem] font-black leading-none tracking-[-0.04em] tabular-nums whitespace-nowrap mt-1.5 ${palette.valueClass}`}
          >
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

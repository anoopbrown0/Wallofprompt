import { useEffect, useRef } from 'react';

interface GraphNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hub: boolean;
  phase: number;
}

interface DataPulse {
  from: number;
  to: number;
  t: number;
  speed: number;
}

/**
 * Graphify-inspired deep obsidian-blue knowledge graph hero backdrop.
 * Features animated interconnected nodes, dashed geometric constellation rings,
 * traveling data-pulse sparks, subtle cursor proximity links, crisp blueprint
 * grid lines, and chamfered tech corners with glowing corner brackets.
 */
export function NightMountainBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let nodes: GraphNode[] = [];
    let pulses: DataPulse[] = [];
    let time = 0;

    const initGraph = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 28 : width < 1024 ? 44 : 62;
      nodes = Array.from({ length: count }, (_, idx) => {
        const isHub = idx % 9 === 0;
        // Slightly bias extra nodes toward the center-right gap between headline & card
        const band =
          idx % 3 === 0
            ? 0.42 + Math.random() * 0.48
            : Math.random();
        return {
          x: band * width,
          y: 0.08 * height + Math.random() * (height * 0.84),
          vx: (Math.random() - 0.5) * (isHub ? 0.14 : 0.24),
          vy: (Math.random() - 0.5) * (isHub ? 0.12 : 0.22),
          r: isHub ? 3.2 : 1.4 + Math.random() * 1.4,
          hub: isHub,
          phase: Math.random() * Math.PI * 2,
        };
      });

      pulses = [];
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Move nodes smoothly
      if (!reduceMotion) {
        time += 0.008;
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 12 || n.x > width - 12) n.vx *= -1;
          if (n.y < 12 || n.y > height - 12) n.vy *= -1;
        }
      }

      const maxDist = width < 640 ? 115 : 155;
      const pointer = pointerRef.current;

      // Dashed geometric rings slowly rotating around hub nodes
      for (const n of nodes) {
        if (!n.hub) continue;
        const ringR = 16 + Math.sin(time * 1.8 + n.phase) * 2.5;
        ctx.save();
        ctx.translate(n.x, n.y);
        ctx.rotate(time * 0.45 + n.phase);
        ctx.beginPath();
        ctx.setLineDash([4, 5]);
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(105, 200, 255, 0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Outer subtle solid tick ring
        ctx.setLineDash([12, 16]);
        ctx.rotate(-time * 0.7);
        ctx.beginPath();
        ctx.arc(0, 0, ringR + 9, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56, 130, 255, 0.16)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
        ctx.restore();
      }

      // Draw network edges (mix of crisp solid and dashed lines like Graphify)
      const activeEdges: Array<[number, number, number]> = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (a.hub || b.hub ? 0.34 : 0.2);
            const isDashed = (i + j) % 4 === 0;
            ctx.beginPath();
            ctx.setLineDash(isDashed ? [3, 5] : []);
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(96, 180, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = a.hub || b.hub ? 1.05 : 0.75;
            ctx.stroke();

            if (dist > 45 && dist < maxDist * 0.92 && (a.hub || b.hub)) {
              activeEdges.push([i, j, dist]);
            }
          }
        }
      }
      ctx.setLineDash([]);

      // Periodically spawn luminous data-pulse packets gliding along edges
      if (!reduceMotion && activeEdges.length > 0 && pulses.length < 10 && Math.random() < 0.08) {
        const edge = activeEdges[Math.floor(Math.random() * activeEdges.length)];
        pulses.push({
          from: edge[0],
          to: edge[1],
          t: 0,
          speed: 0.012 + Math.random() * 0.014,
        });
      }

      // Advance & draw traveling sparks
      for (let p = pulses.length - 1; p >= 0; p--) {
        const pulse = pulses[p];
        pulse.t += pulse.speed;
        if (pulse.t >= 1 || !nodes[pulse.from] || !nodes[pulse.to]) {
          pulses.splice(p, 1);
          continue;
        }
        const a = nodes[pulse.from];
        const b = nodes[pulse.to];
        const px = a.x + (b.x - a.x) * pulse.t;
        const py = a.y + (b.y - a.y) * pulse.t;

        const glow = ctx.createRadialGradient(px, py, 0, px, py, 8);
        glow.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
        glow.addColorStop(0.35, 'rgba(56, 189, 248, 0.65)');
        glow.addColorStop(1, 'rgba(29, 107, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cursor proximity links for crisp live interactivity
      if (pointer.active) {
        for (const n of nodes) {
          const dist = Math.hypot(pointer.x - n.x, pointer.y - n.y);
          if (dist < 140) {
            const alpha = (1 - dist / 140) * 0.42;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(n.x, n.y);
            ctx.strokeStyle = `rgba(125, 211, 252, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.95;
            ctx.stroke();
          }
        }
      }

      // Draw crisp glowing nodes
      for (const n of nodes) {
        const twinkle = n.hub
          ? 0.85 + Math.sin(time * 2.4 + n.phase) * 0.15
          : 0.55 + Math.sin(time * 1.6 + n.phase) * 0.25;

        const haloR = n.hub ? 11 : 5;
        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, haloR);
        grad.addColorStop(0, `rgba(125, 211, 252, ${(twinkle * 0.62).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(29, 107, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, haloR, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.hub
          ? `rgba(224, 242, 254, ${twinkle.toFixed(3)})`
          : `rgba(147, 197, 253, ${(twinkle * 0.85).toFixed(3)})`;
        ctx.fill();
      }

      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: inside,
      };
    };

    const handleLeave = () => {
      pointerRef.current.active = false;
    };

    initGraph();
    drawFrame();

    window.addEventListener('resize', initGraph);
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerleave', handleLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', initGraph);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* Dark electric-blue hero sky, blueprint grid, ambient glows, mobile circles & live nodes */}
      <div className="absolute inset-0 overflow-hidden bg-gradient-to-b from-[#010514] via-[#03102F] to-[#051B4D]">
        {/* Subtle architectural blueprint grid */}
        <div
          className="absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(56, 189, 248, 0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.16) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage:
              'radial-gradient(ellipse 88% 92% at 60% 42%, #000 0%, rgba(0,0,0,0.45) 68%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 88% 92% at 60% 42%, #000 0%, rgba(0,0,0,0.45) 68%, transparent 100%)',
          }}
        />

        {/* Smooth electric-blue ambient glow */}
        <div className="absolute -top-24 left-[36%] w-[520px] h-[300px] rounded-full bg-[#1D6BFF]/22 blur-[100px]" />
        <div className="absolute bottom-6 right-[10%] w-[460px] h-[220px] rounded-full bg-[#0EA5E9]/22 blur-[96px]" />
        <div className="absolute top-[10%] left-[-6%] w-[360px] h-[240px] rounded-full bg-[#0B45D6]/18 blur-[90px]" />

        {/* Mobile-only concentric dashed geometric circles (preserved as requested) */}
        <svg
          viewBox="0 0 1440 340"
          preserveAspectRatio="xMidYMax slice"
          className="md:hidden absolute inset-0 w-full h-full opacity-55"
        >
          <g fill="none" stroke="#60B4FF">
            <circle cx="820" cy="185" r="165" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="6 8" />
            <circle cx="820" cy="185" r="250" strokeOpacity="0.11" strokeWidth="1" strokeDasharray="3 10" />
          </g>
        </svg>

        {/* Live animated Graphify-style node & edge canvas */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

        {/* Gentle readability vignette behind headline & tool icons */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_48%_78%_at_26%_44%,rgba(1,5,20,0.58),transparent_80%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#010514]/38 via-transparent to-transparent" />
      </div>

      {/* Crisp rolling wave separation + fading electric-blue binary 0/1 matrix */}
      <BinaryWaveSeparator />
    </div>
  );
}

/**
 * Renders an organic rolling wave carving cleanly along the bottom of the dark-blue hero,
 * with crisp electric-blue binary 0/1 columns fading smoothly down into the page background.
 */
function BinaryWaveSeparator() {
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastDraw = 0;

    // Deterministic smooth rolling wave matching the reference silhouette
    const getWaveY = (x: number, w: number, baseY: number, amp: number): number => {
      const t = x / Math.max(1, w);
      const wave =
        Math.sin(t * Math.PI * 6.0 - 0.5) * 0.42 +
        Math.sin(t * Math.PI * 10.6 + 1.15) * 0.34 +
        Math.cos(t * Math.PI * 16.4 - 0.4) * 0.18 +
        Math.sin(t * Math.PI * 2.8 + 0.8) * 0.16;
      return baseY + wave * amp;
    };

    const draw = (time: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));

      if (nextW !== width || nextH !== height) {
        width = nextW;
        height = nextH;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains('dark');
      const pageBg = isDark ? '#060913' : '#FFFFFF';

      const baseY = width < 640 ? 22 : 24;
      const amp = width < 640 ? 11 : 17;
      const stepX = width < 640 ? 2 : 3;
      // Cover slightly past the bottom edge of the dark-blue container (44px mobile, 46px sm/tablet/desktop)
      // so no dark horizontal line or subpixel seam ever appears beneath the wave carve-out.
      const darkEdgeY = (width < 640 ? 44 : 46) + 1.5;

      // 1. Solid pageBg fill strictly inside the bottom edge of the dark-blue backdrop
      //    so the blue hero is carved into the smooth rolling wave without masking text below.
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, darkEdgeY);
      for (let x = 0; x <= width + stepX; x += stepX) {
        ctx.lineTo(x, getWaveY(x, width, baseY, amp));
      }
      ctx.lineTo(width, darkEdgeY);
      ctx.closePath();
      ctx.fillStyle = pageBg;
      ctx.fill();
      ctx.restore();

      // 2. Clip everything strictly below the wave curve (transparent background below darkEdgeY)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, height + 2);
      for (let x = 0; x <= width + stepX; x += stepX) {
        ctx.lineTo(x, getWaveY(x, width, baseY, amp));
      }
      ctx.lineTo(width, height + 2);
      ctx.closePath();
      ctx.clip();

      // Soft luminous glow band right underneath the wave crest (subtle blue bleed onto white)
      const colW = width < 640 ? 7.5 : 8;
      const rowH = width < 640 ? 8.5 : 9;
      const fadeLen = width < 640 ? 64 : 74;
      const cols = Math.ceil(width / colW);
      const maxRows = Math.ceil(height / rowH);

      ctx.font = `700 ${width < 640 ? 7.5 : 8}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      // Subtle animated tick every ~750ms for gentle living matrix feel
      const tick = reduceMotion ? 0 : Math.floor(time / 750);

      for (let c = 0; c < cols; c++) {
        const x = c * colW + colW * 0.5;
        const wy = getWaveY(x, width, baseY, amp);

        // Start right at the wave crest row
        const startRow = Math.max(0, Math.floor((wy - 1) / rowH));

        for (let r = startRow; r < maxRows; r++) {
          const y = r * rowH;
          const dist = y - wy;
          if (dist < -2) continue;

          const norm = Math.min(1, Math.max(0, dist / fadeLen));
          // Steep luminous top fading gracefully to invisible white
          const alpha = Math.pow(1 - norm, 1.85);
          if (alpha < 0.03) break;

          // Stable pseudo-random bit with tiny occasional shimmer
          const seed = Math.sin(c * 127.1 + r * 311.7) * 43758.5453;
          const frac = seed - Math.floor(seed);
          const twinkle =
            !reduceMotion && ((c * 17 + r * 31 + tick) % 67 === 0) ? 1 : 0;
          const bit = (frac > 0.48 ? 1 : 0) ^ twinkle;

          // Reduced brightness/opacity by 50% for a softer, cleaner transition
          if (isDark) {
            const g = Math.round(145 + (1 - norm) * 65);
            ctx.fillStyle = `rgba(56, ${g}, 248, ${(alpha * 0.45).toFixed(3)})`;
          } else {
            const rCol = Math.round(29 + norm * 35);
            const gCol = Math.round(98 + norm * 48);
            const bCol = Math.round(255 - norm * 10);
            ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${(alpha * 0.46).toFixed(3)})`;
          }

          ctx.fillText(bit === 1 ? '1' : '0', x, y);
        }
      }

      ctx.restore();
    };

    const loop = (time: number) => {
      if (time - lastDraw > 250) {
        lastDraw = time;
        draw(time);
      }
      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    draw(0);
    if (!reduceMotion) {
      rafId = window.requestAnimationFrame(loop);
    }

    const onResize = () => draw(performance.now());
    window.addEventListener('resize', onResize);

    const observer = new MutationObserver(() => draw(performance.now()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={waveCanvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-[-62px] sm:bottom-[-66px] w-full h-[106px] sm:h-[112px]"
    />
  );
}

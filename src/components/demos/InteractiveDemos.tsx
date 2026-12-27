import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Shuffle, Trash2 } from 'lucide-react';
import type { DemoKey } from '../../data/projects';

/* -------------------------------------------------------------------------- */
/* 1. Orbital Drift — Playable Canvas 2D gravity slingshot game               */
/* -------------------------------------------------------------------------- */

function OrbitalDriftDemo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    score: 0,
    best: 0,
    probesLeft: 5,
    probe: {
      active: false,
      x: 110,
      y: 230,
      vx: 0,
      vy: 0,
      trail: [] as { x: number; y: number }[],
    },
    beacon: { x: 430, y: 110, radius: 13 },
    launchAngle: -0.58,
    aimPhase: 0,
  });

  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem('monoprompt_orbital_best') || 0);
    } catch {
      return 0;
    }
  });
  const [probesLeft, setProbesLeft] = useState(5);
  const [statusLabel, setStatusLabel] = useState('Click inside the field to launch');

  useEffect(() => {
    stateRef.current.best = best;
  }, [best]);

  const placeNewBeacon = useCallback(() => {
    const cx = 300;
    const cy = 165;
    const angle = Math.random() * 1.4 - 0.7 + (Math.random() > 0.5 ? 0 : Math.PI);
    const dist = 105 + Math.random() * 48;
    stateRef.current.beacon = {
      x: Math.max(60, Math.min(540, cx + Math.cos(angle) * dist)),
      y: Math.max(46, Math.min(284, cy + Math.sin(angle) * dist)),
      radius: 13,
    };
  }, []);

  const resetGame = useCallback(() => {
    stateRef.current.score = 0;
    stateRef.current.probesLeft = 5;
    stateRef.current.probe.active = false;
    stateRef.current.probe.trail = [];
    setScore(0);
    setProbesLeft(5);
    setStatusLabel('Click inside the field to launch');
    placeNewBeacon();
  }, [placeNewBeacon]);

  const handleCanvasClick = useCallback(() => {
    const s = stateRef.current;
    if (s.probesLeft <= 0) {
      resetGame();
      return;
    }
    if (s.probe.active) return;

    const speed = 4.1;
    s.probe.active = true;
    s.probe.x = 112;
    s.probe.y = 228;
    s.probe.vx = Math.cos(s.launchAngle) * speed;
    s.probe.vy = Math.sin(s.launchAngle) * speed;
    s.probe.trail = [{ x: s.probe.x, y: s.probe.y }];
    s.probesLeft -= 1;
    setProbesLeft(s.probesLeft);
    setStatusLabel('In flight');
  }, [resetGame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const W = 600;
    const H = 330;
    const cx = 300;
    const cy = 165;
    const planetR = 34;
    const GM = 1650;

    const tick = () => {
      const s = stateRef.current;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#07090D';
      ctx.fillRect(0, 0, W, H);

      [68, 108, 148, 188].forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${idx === 1 ? 0.12 : 0.06})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      const grad = ctx.createRadialGradient(cx - 10, cy - 10, 6, cx, cy, planetR);
      grad.addColorStop(0, '#2B3240');
      grad.addColorStop(1, '#0E1219');
      ctx.beginPath();
      ctx.arc(cx, cy, planetR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(244,246,249,0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const { beacon } = s;
      ctx.beginPath();
      ctx.arc(beacon.x, beacon.y, beacon.radius + 7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(96,165,250,0.14)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(beacon.x, beacon.y, beacon.radius - 4, 0, Math.PI * 2);
      ctx.fillStyle = '#A78BFA';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(beacon.x, beacon.y, beacon.radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(244,246,249,0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();

      if (!s.probe.active) {
        s.aimPhase += 0.022;
        s.launchAngle = -0.62 + Math.sin(s.aimPhase) * 0.42;

        const sx = 112;
        const sy = 228;
        ctx.beginPath();
        ctx.setLineDash([4, 6]);
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(s.launchAngle) * 76, sy + Math.sin(s.launchAngle) * 76);
        ctx.strokeStyle = 'rgba(244,246,249,0.52)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#F4F6F9';
        ctx.fill();
      } else {
        const p = s.probe;
        const dx = cx - p.x;
        const dy = cy - p.y;
        const distSq = dx * dx + dy * dy;
        const dist = Math.sqrt(distSq);

        if (dist > planetR) {
          const force = GM / Math.max(distSq, 1400);
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
          p.x += p.vx;
          p.y += p.vy;
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 75) p.trail.shift();
        }

        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let i = 1; i < p.trail.length; i++) {
            ctx.lineTo(p.trail[i].x, p.trail[i].y);
          }
          ctx.strokeStyle = 'rgba(96,165,250,0.85)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#F4F6F9';
        ctx.fill();

        const bDist = Math.hypot(p.x - beacon.x, p.y - beacon.y);
        if (bDist < beacon.radius + 9) {
          s.score += 1;
          setScore(s.score);
          if (s.score > s.best) {
            s.best = s.score;
            setBest(s.score);
            try {
              localStorage.setItem('monoprompt_orbital_best', String(s.score));
            } catch {
              // ignore storage errors
            }
          }
          s.probesLeft += 1;
          setProbesLeft(s.probesLeft);
          setStatusLabel('Beacon captured (+1 probe)');
          p.active = false;
          p.trail = [];
          placeNewBeacon();
        } else if (dist <= planetR + 3 || p.x < -30 || p.x > W + 30 || p.y < -30 || p.y > H + 30) {
          p.active = false;
          setStatusLabel(
            s.probesLeft > 0 ? 'Trajectory lost — click to relaunch' : 'Run complete — click to restart'
          );
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [placeNewBeacon]);

  return (
    <div className="space-y-4">
      <div className="relative rounded-xl overflow-hidden border border-slate-900/[0.1] dark:border-white/[0.1] bg-[#07090D]">
        <canvas
          ref={canvasRef}
          width={600}
          height={330}
          onClick={handleCanvasClick}
          className="w-full h-auto block cursor-crosshair"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 text-[14px]">
        <div className="flex items-center gap-5 text-slate-600 dark:text-[#A3ABB8] tabular-nums">
          <span>
            Score <strong className="text-slate-950 dark:text-[#F4F6F9] font-medium ml-1">{score}</strong>
          </span>
          <span>
            Best <strong className="text-slate-950 dark:text-[#F4F6F9] font-medium ml-1">{best}</strong>
          </span>
          <span>
            Probes <strong className="text-slate-950 dark:text-[#F4F6F9] font-medium ml-1">{probesLeft}</strong>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[13px] text-slate-500 dark:text-[#7D8696]">{statusLabel}</span>
          <button
            type="button"
            onClick={resetGame}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-slate-900 dark:text-[#F4F6F9] border border-slate-900/[0.14] dark:border-white/[0.14] rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Sound Loom — Interactive Web Audio API 4x8 Step Sequencer               */
/* -------------------------------------------------------------------------- */

const NOTE_ROWS = [
  { label: 'E5', freq: 659.25 },
  { label: 'B4', freq: 493.88 },
  { label: 'A4', freq: 440.0 },
  { label: 'E4', freq: 329.63 },
];

const DEFAULT_PATTERN: boolean[][] = [
  [true, false, false, false, true, false, false, false],
  [false, false, true, false, false, false, true, false],
  [false, false, false, true, false, true, false, false],
  [true, false, false, false, false, false, true, false],
];

function SoundLoomDemo() {
  const [grid, setGrid] = useState<boolean[][]>(() => DEFAULT_PATTERN.map((r) => [...r]));
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const [bpm, setBpm] = useState(112);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gridRef = useRef(grid);
  gridRef.current = grid;

  const playTone = useCallback((freq: number) => {
    try {
      if (!audioCtxRef.current) {
        const AudioContextCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioContextCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // ignore audio errors
    }
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = (60 / bpm / 2) * 1000;
    let current = step < 0 ? 0 : step;

    const timer = window.setInterval(() => {
      current = (current + 1) % 8;
      setStep(current);
      gridRef.current.forEach((row, rIdx) => {
        if (row[current]) {
          playTone(NOTE_ROWS[rIdx].freq);
        }
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, bpm, playTone, step]);

  const toggleCell = (r: number, c: number) => {
    setGrid((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = !next[r][c];
      if (next[r][c]) playTone(NOTE_ROWS[r].freq);
      return next;
    });
  };

  return (
    <div className="space-y-5 rounded-xl border border-[#E2E5F1] dark:border-white/[0.1] bg-[#F4F5FA] dark:bg-[#0B0C14] p-6">
      <div className="space-y-3">
        {grid.map((row, rIdx) => (
          <div key={NOTE_ROWS[rIdx].label} className="grid grid-cols-[44px_1fr] items-center gap-3">
            <span className="font-mono text-[13px] text-[#64748B] dark:text-[#94A3B8] tabular-nums">
              {NOTE_ROWS[rIdx].label}
            </span>
            <div className="grid grid-cols-8 gap-2">
              {row.map((active, cIdx) => {
                const isCurrent = step === cIdx;
                return (
                  <button
                    key={cIdx}
                    type="button"
                    aria-label={`Toggle note ${NOTE_ROWS[rIdx].label} step ${cIdx + 1}`}
                    aria-pressed={active}
                    onClick={() => toggleCell(rIdx, cIdx)}
                    className={`h-12 rounded-lg border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6842FF] dark:focus-visible:ring-[#A78BFA] ${
                      active
                        ? 'bg-[#6842FF] dark:bg-[#7C5CFF] border-[#5230E0] dark:border-[#A78BFA] shadow-[0_0_16px_-4px_rgba(104,66,255,0.65)]'
                        : 'bg-white dark:bg-white/[0.04] border-[#E2E5F1] dark:border-white/[0.09] hover:border-[#6842FF]/50 dark:hover:border-white/[0.24]'
                    } ${isCurrent ? 'ring-2 ring-[#0F111A]/75 dark:ring-[#38BDF8]' : ''}`}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-900/[0.08] dark:border-white/[0.08]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (!isPlaying && step < 0) setStep(0);
              setIsPlaying((v) => !v);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium rounded-lg bg-[#0B0F17] text-white dark:bg-[#F4F6F9] dark:text-[#07080B] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStep(-1);
              setGrid(NOTE_ROWS.map(() => Array(8).fill(false)));
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium rounded-lg border border-slate-900/[0.12] dark:border-white/[0.12] text-slate-600 dark:text-[#A3ABB8] hover:text-slate-950 dark:hover:text-[#F4F6F9] hover:bg-white dark:hover:bg-white/[0.05] transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>

        <label className="flex items-center gap-3 text-[13px] text-slate-600 dark:text-[#A3ABB8] tabular-nums min-w-[210px]">
          <span className="whitespace-nowrap">Tempo {bpm} BPM</span>
          <input
            type="range"
            min={70}
            max={160}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="studio-slider"
          />
        </label>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Grid Balance — Interactive Renewable Microgrid Simulator                */
/* -------------------------------------------------------------------------- */

function GridBalanceDemo() {
  const [solar, setSolar] = useState(48);
  const [wind, setWind] = useState(34);
  const [hydro, setHydro] = useState(24);
  const [demand, setDemand] = useState(92);

  const totalSupply = solar + wind + hydro;
  const balance = totalSupply - demand;
  const frequency = (50 + balance * 0.0045).toFixed(2);
  const statusText = balance >= 6 ? 'Surplus' : balance >= -6 ? 'Balanced' : 'Deficit';

  const points = useMemo(() => {
    const supplyPts: string[] = [];
    const demandPts: string[] = [];
    for (let h = 0; h <= 24; h++) {
      const x = (h / 24) * 560 + 20;
      const solarFactor = Math.max(0, Math.sin(((h - 6) / 12) * Math.PI));
      const windFactor = 0.72 + Math.sin(h * 0.45) * 0.25;
      const supplyMw = solar * solarFactor * 1.15 + wind * windFactor + hydro;
      const demandMw = demand * (0.68 + 0.34 * Math.sin(((h - 7) / 14) * Math.PI) * 0.9);
      const sy = 165 - Math.min(148, supplyMw * 0.95);
      const dy = 165 - Math.min(148, demandMw * 0.95);
      supplyPts.push(`${x.toFixed(1)},${sy.toFixed(1)}`);
      demandPts.push(`${x.toFixed(1)},${dy.toFixed(1)}`);
    }
    return {
      supplyLine: supplyPts.join(' '),
      demandLine: demandPts.join(' '),
    };
  }, [solar, wind, hydro, demand]);

  return (
    <div className="space-y-5 rounded-xl border border-[#E2E5F1] dark:border-white/[0.1] bg-[#F4F5FA] dark:bg-[#0B0C14] p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-slate-900/[0.08] dark:border-white/[0.08]">
        <div className="flex flex-wrap items-baseline gap-7 tabular-nums">
          <div>
            <span className="block text-[12.5px] text-slate-500 dark:text-[#7D8696]">Supply</span>
            <span className="text-2xl font-medium text-slate-950 dark:text-[#F4F6F9]">{totalSupply} MW</span>
          </div>
          <div>
            <span className="block text-[12.5px] text-slate-500 dark:text-[#7D8696]">Net Balance</span>
            <span className="text-2xl font-medium text-slate-950 dark:text-[#F4F6F9]">
              {balance >= 0 ? `+${balance}` : balance} MW
            </span>
          </div>
          <div>
            <span className="block text-[12.5px] text-slate-500 dark:text-[#7D8696]">Frequency</span>
            <span className="text-2xl font-medium text-slate-950 dark:text-[#F4F6F9]">{frequency} Hz</span>
          </div>
        </div>
        <span className="text-[13px] font-medium text-slate-600 dark:text-[#A3ABB8]">
          Grid State · {statusText}
        </span>
      </div>

      <svg viewBox="0 0 600 185" className="w-full h-auto block" role="img" aria-label="24-hour energy supply and demand curve">
        {[40, 82, 124, 165].map((y) => (
          <line key={y} x1="20" y1={y} x2="580" y2={y} stroke="currentColor" className="text-slate-900/10 dark:text-white/[0.07]" strokeWidth="1" />
        ))}
        <polyline
          points={points.demandLine}
          fill="none"
          stroke="currentColor"
          className="text-slate-900/40 dark:text-[#F4F6F9]/40"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <polyline
          points={points.supplyLine}
          fill="none"
          stroke="currentColor"
          className="text-[#6842FF] dark:text-[#38BDF8]"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <text x="20" y="180" className="fill-slate-500 dark:fill-[#7D8696]" fontSize="10.5" fontFamily="JetBrains Mono, monospace">00:00</text>
        <text x="284" y="180" className="fill-slate-500 dark:fill-[#7D8696]" fontSize="10.5" fontFamily="JetBrains Mono, monospace">12:00</text>
        <text x="546" y="180" className="fill-slate-500 dark:fill-[#7D8696]" fontSize="10.5" fontFamily="JetBrains Mono, monospace">24:00</text>
      </svg>

      <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4 pt-2">
        {[
          { label: 'Solar', value: solar, setter: setSolar },
          { label: 'Wind', value: wind, setter: setWind },
          { label: 'Hydro', value: hydro, setter: setHydro },
          { label: 'Demand', value: demand, setter: setDemand },
        ].map((ctrl) => (
          <label key={ctrl.label} className="space-y-2 block">
            <div className="flex items-center justify-between text-[13px] tabular-nums">
              <span className="text-slate-600 dark:text-[#A3ABB8]">{ctrl.label}</span>
              <span className="text-slate-950 dark:text-[#F4F6F9] font-medium">{ctrl.value} MW</span>
            </div>
            <input
              type="range"
              min={10}
              max={120}
              value={ctrl.value}
              onChange={(e) => ctrl.setter(Number(e.target.value))}
              className="studio-slider"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Tactile Grid — Playable Optical Path Rotation Puzzle                    */
/* -------------------------------------------------------------------------- */

interface TileDef {
  baseDirs: number[];
  rot: number;
}

const SOLVED_BOARD: number[][][] = [
  [[1, 2], [1, 3], [2, 3]],
  [[0, 1], [1, 3], [0, 3]],
  [[1, 2], [0, 3], [0, 2]],
];

function rotatedDirs(base: number[], rot: number): number[] {
  return base.map((d) => (d + rot) % 4);
}

function TactileGridDemo() {
  const [tiles, setTiles] = useState<TileDef[]>(() =>
    SOLVED_BOARD.flat().map((baseDirs, i) => ({
      baseDirs,
      rot: i === 0 || i === 8 ? 0 : (i % 3) + 1,
    }))
  );
  const [moves, setMoves] = useState(0);

  const rotateTile = (idx: number) => {
    setTiles((prev) =>
      prev.map((t, i) => (i === idx ? { ...t, rot: (t.rot + 1) % 4 } : t))
    );
    setMoves((m) => m + 1);
  };

  const resetPuzzle = () => {
    setTiles(
      SOLVED_BOARD.flat().map((baseDirs, i) => ({
        baseDirs,
        rot: (i * 2 + 1) % 4 || 1,
      }))
    );
    setMoves(0);
  };

  const energized = useMemo(() => {
    const size = 3;
    const active = new Set<number>([0]);
    const queue = [0];
    const deltas = [
      { dr: -1, dc: 0, opp: 2 },
      { dr: 0, dc: 1, opp: 3 },
      { dr: 1, dc: 0, opp: 0 },
      { dr: 0, dc: -1, opp: 1 },
    ];

    while (queue.length > 0) {
      const curr = queue.shift()!;
      const r = Math.floor(curr / size);
      const c = curr % size;
      const currDirs = rotatedDirs(tiles[curr].baseDirs, tiles[curr].rot);

      for (const dir of currDirs) {
        const nr = r + deltas[dir].dr;
        const nc = c + deltas[dir].dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        const nextIdx = nr * size + nc;
        if (active.has(nextIdx)) continue;
        const nextDirs = rotatedDirs(tiles[nextIdx].baseDirs, tiles[nextIdx].rot);
        if (nextDirs.includes(deltas[dir].opp)) {
          active.add(nextIdx);
          queue.push(nextIdx);
        }
      }
    }
    return active;
  }, [tiles]);

  const solved = energized.has(8);

  return (
    <div className="space-y-5 rounded-xl border border-[#E2E5F1] dark:border-white/[0.1] bg-[#F4F5FA] dark:bg-[#0B0C14] p-6">
      <div className="grid grid-cols-3 gap-3 max-w-[330px] mx-auto">
        {tiles.map((tile, idx) => {
          const isLit = energized.has(idx);
          const isEnd = idx === 8;
          const isStart = idx === 0;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => rotateTile(idx)}
              aria-label={`Rotate conduit block ${idx + 1}`}
              className={`aspect-square rounded-xl border transition-colors duration-150 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6842FF] dark:focus-visible:ring-[#A78BFA] ${
                isLit
                  ? 'bg-[#6842FF]/15 dark:bg-[#6842FF]/20 border-[#6842FF]/60 dark:border-[#A78BFA]/70 shadow-[0_0_20px_-8px_rgba(104,66,255,0.75)]'
                  : 'bg-white dark:bg-white/[0.03] border-[#E2E5F1] dark:border-white/[0.09] hover:border-[#6842FF]/45 dark:hover:border-white/[0.24]'
              }`}
            >
              <svg
                viewBox="0 0 64 64"
                className="w-16 h-16 transition-transform duration-150"
                style={{ transform: `rotate(${tile.rot * 90}deg)` }}
              >
                {tile.baseDirs.includes(0) && (
                  <line x1="32" y1="32" x2="32" y2="4" stroke="currentColor" className={isLit ? 'text-[#6842FF] dark:text-[#A78BFA]' : 'text-slate-400 dark:text-slate-500'} strokeWidth="5" strokeLinecap="round" />
                )}
                {tile.baseDirs.includes(1) && (
                  <line x1="32" y1="32" x2="60" y2="32" stroke="currentColor" className={isLit ? 'text-[#6842FF] dark:text-[#A78BFA]' : 'text-slate-400 dark:text-slate-500'} strokeWidth="5" strokeLinecap="round" />
                )}
                {tile.baseDirs.includes(2) && (
                  <line x1="32" y1="32" x2="32" y2="60" stroke="currentColor" className={isLit ? 'text-[#6842FF] dark:text-[#A78BFA]' : 'text-slate-400 dark:text-slate-500'} strokeWidth="5" strokeLinecap="round" />
                )}
                {tile.baseDirs.includes(3) && (
                  <line x1="32" y1="32" x2="4" y2="32" stroke="currentColor" className={isLit ? 'text-[#6842FF] dark:text-[#A78BFA]' : 'text-slate-400 dark:text-slate-500'} strokeWidth="5" strokeLinecap="round" />
                )}
                <circle
                  cx="32"
                  cy="32"
                  r={isStart || isEnd ? 7 : 4}
                  className={
                    isStart || isLit
                      ? 'fill-[#0B0F17] dark:fill-[#F4F6F9]'
                      : 'fill-slate-400 dark:fill-slate-500'
                  }
                />
              </svg>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-900/[0.08] dark:border-white/[0.08] text-[13px]">
        <div className="text-slate-600 dark:text-[#A3ABB8] tabular-nums">
          {solved
            ? `Circuit complete in ${moves} moves`
            : `Connect top-left to bottom-right · Moves: ${moves}`}
        </div>
        <button
          type="button"
          onClick={resetPuzzle}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 font-medium text-slate-900 dark:text-[#F4F6F9] border border-slate-900/[0.14] dark:border-white/[0.14] rounded-lg hover:bg-white dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Reshuffle
        </button>
      </div>
    </div>
  );
}

export function InteractiveDemo({ demoKey }: { demoKey: DemoKey }) {
  if (demoKey === 'orbital') return <OrbitalDriftDemo />;
  if (demoKey === 'sound') return <SoundLoomDemo />;
  if (demoKey === 'grid') return <GridBalanceDemo />;
  return <TactileGridDemo />;
}

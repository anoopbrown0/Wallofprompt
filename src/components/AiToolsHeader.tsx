import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Minus,
  Move,
  Play,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { ShowcaseProject } from '../data/projects';
import { NightMountainBackdrop } from './NightMountainBackdrop';
import { RankMedalBadge } from './RankMedal';

export interface AiToolDefinition {
  id: string;
  name: string;
  vendor: string;
  keywords: string[];
}

export const FEATURED_AI_TOOLS: AiToolDefinition[] = [
  {
    id: 'claude',
    name: 'Claude',
    vendor: 'Anthropic',
    keywords: ['claude', 'sonnet', 'opus'],
  },
  {
    id: 'gemini',
    name: 'Gemini',
    vendor: 'Google DeepMind',
    keywords: ['gemini', 'ai studio', 'google ai'],
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    vendor: 'OpenAI',
    keywords: ['chatgpt', 'gpt', 'openai', 'codex'],
  },
  {
    id: 'cursor',
    name: 'Cursor',
    vendor: 'AI Editor',
    keywords: ['cursor'],
  },
];

/** Official crisp monochrome vector brand marks matching the reference hero strip. */
function ToolEmblem({ id }: { id: string }) {
  if (id === 'claude') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-[15px] h-[15px] shrink-0" aria-hidden="true">
        <path
          fill="currentColor"
          d="m4.714 15.956l4.718-2.648l.079-.23l-.08-.128h-.23l-.79-.048l-2.695-.073l-2.337-.097l-2.265-.122l-.57-.121l-.535-.704l.055-.353l.48-.321l.685.06l1.518.104l2.277.157l1.651.098l2.447.255h.389l.054-.158l-.133-.097l-.103-.098l-2.356-1.596l-2.55-1.688l-1.336-.972l-.722-.491L2 6.223l-.158-1.008l.656-.722l.88.06l.224.061l.893.686l1.906 1.476l2.49 1.833l.364.304l.146-.104l.018-.072l-.164-.274l-1.354-2.446l-1.445-2.49l-.644-1.032l-.17-.619a3 3 0 0 1-.103-.729L6.287.133L6.7 0l.995.134l.42.364l.619 1.415L9.735 4.14l1.555 3.03l.455.898l.243.832l.09.255h.159V9.01l.127-1.706l.237-2.095l.23-2.695l.08-.76l.376-.91l.747-.492l.583.28l.48.685l-.067.444l-.286 1.851l-.558 2.903l-.365 1.942h.213l.243-.242l.983-1.306l1.652-2.064l.728-.82l.85-.904l.547-.431h1.032l.759 1.129l-.34 1.166l-1.063 1.347l-.88 1.142l-1.263 1.7l-.79 1.36l.074.11l.188-.02l2.853-.606l1.542-.28l1.84-.315l.832.388l.09.395l-.327.807l-1.967.486l-2.307.462l-3.436.813l-.043.03l.049.061l1.548.146l.662.036h1.62l3.018.225l.79.522l.473.638l-.08.485l-1.213.62l-1.64-.389l-3.825-.91l-1.31-.329h-.183v.11l1.093 1.068l2.003 1.81l2.508 2.33l.127.578l-.321.455l-.34-.049l-2.204-1.657l-.85-.747l-1.925-1.62h-.127v.17l.443.649l2.343 3.521l.122 1.08l-.17.353l-.607.213l-.668-.122l-1.372-1.924l-1.415-2.168l-1.141-1.943l-.14.08l-.674 7.254l-.316.37l-.728.28l-.607-.461l-.322-.747l.322-1.476l.388-1.924l.316-1.53l.285-1.9l.17-.632l-.012-.042l-.14.018l-1.432 1.967l-2.18 2.945l-1.724 1.845l-.413.164l-.716-.37l.066-.662l.401-.589l2.386-3.036l1.439-1.882l.929-1.086l-.006-.158h-.055L4.138 18.56l-1.13.146l-.485-.456l.06-.746l.231-.243l1.907-1.312Z"
        />
      </svg>
    );
  }

  if (id === 'gemini') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-[15px] h-[15px] shrink-0" aria-hidden="true">
        <path
          fill="currentColor"
          d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"
        />
      </svg>
    );
  }

  if (id === 'chatgpt') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="w-[15px] h-[15px] shrink-0" aria-hidden="true">
        <path
          fill="currentColor"
          d="M22.282 9.821a6 6 0 0 0-.516-4.91a6.05 6.05 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a6 6 0 0 0-3.998 2.9a6.05 6.05 0 0 0 .743 7.097a5.98 5.98 0 0 0 .51 4.911a6.05 6.05 0 0 0 6.515 2.9A6 6 0 0 0 13.26 24a6.06 6.06 0 0 0 5.772-4.206a6 6 0 0 0 3.997-2.9a6.06 6.06 0 0 0-.747-7.073M13.26 22.43a4.48 4.48 0 0 1-2.876-1.04l.141-.081l4.779-2.758a.8.8 0 0 0 .392-.681v-6.737l2.02 1.168a.07.07 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494M3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085l4.783 2.759a.77.77 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646M2.34 7.896a4.5 4.5 0 0 1 2.366-1.973V11.6a.77.77 0 0 0 .388.677l5.815 3.354l-2.02 1.168a.08.08 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.08.08 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667m2.01-3.023l-.141-.085l-4.774-2.782a.78.78 0 0 0-.785 0L9.409 9.23V6.897a.07.07 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.8.8 0 0 0-.393.681zm1.097-2.365l2.602-1.5l2.607 1.5v2.999l-2.597 1.5l-2.607-1.5Z"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-[14px] h-[14px] shrink-0" aria-hidden="true">
      <path
        fill="currentColor"
        d="M23.44 5.67L12.5 0.13a1.14 1.14 0 0 0-1.13 0L0.48 5.67C0.18 5.84 0 6.16 0 6.5v11c0 0.34 0.18 0.66 0.48 0.83l10.89 5.54a1.14 1.14 0 0 0 1.13 0l10.89-5.54c0.3-0.17 0.48-0.49 0.48-0.83v-11c0-0.34-0.18-0.66-0.43-0.83zM22.76 7.01L12.18 23.01c-0.07 0.12-0.26 0.07-0.26-0.07V12.33c0-0.24-0.13-0.46-0.34-0.58L1.27 6.55c-0.12-0.07-0.07-0.26 0.07-0.26h21.03c0.3 0 0.49 0.32 0.34 0.58l-0.02 0.14z"
      />
    </svg>
  );
}

interface AiToolsHeaderProps {
  projects: ShowcaseProject[];
  selectedToolId: string | null;
  searchQuery: string;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  onSearchChange: (value: string) => void;
  onSelectTool: (toolId: string | null) => void;
  onOpenProject: (project: ShowcaseProject) => void;
}

type BreakpointKey = 'mobile' | 'tablet' | 'desktop';

interface CardPlacement {
  x: number;
  y: number;
  scale: number;
}

type CardLayoutMap = Record<BreakpointKey, CardPlacement>;

const STORAGE_HERO_CARD_LAYOUT_KEY = 'wall_of_prompt_hero_card_layout';

const DEFAULT_PLACEMENT: CardPlacement = { x: 0, y: 0, scale: 1 };

const DEFAULT_LAYOUT_MAP: CardLayoutMap = {
  mobile: { ...DEFAULT_PLACEMENT },
  tablet: { ...DEFAULT_PLACEMENT },
  desktop: { ...DEFAULT_PLACEMENT },
};

const BREAKPOINT_BOUNDS: Record<
  BreakpointKey,
  { minX: number; maxX: number; minY: number; maxY: number; minScale: number; maxScale: number; snaps: { l: number; c: number; r: number } }
> = {
  mobile: {
    minX: -48,
    maxX: 48,
    minY: -44,
    maxY: 64,
    minScale: 0.72,
    maxScale: 1.08,
    snaps: { l: -28, c: 0, r: 28 },
  },
  tablet: {
    minX: -220,
    maxX: 40,
    minY: -36,
    maxY: 72,
    minScale: 0.72,
    maxScale: 1.16,
    snaps: { l: -156, c: -78, r: 0 },
  },
  desktop: {
    minX: -480,
    maxX: 40,
    minY: -36,
    maxY: 84,
    minScale: 0.72,
    maxScale: 1.22,
    snaps: { l: -320, c: -160, r: 0 },
  },
};

function getBreakpointKey(): BreakpointKey {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function clampPlacement(bp: BreakpointKey, p: Partial<CardPlacement>): CardPlacement {
  const b = BREAKPOINT_BOUNDS[bp];
  const x = typeof p.x === 'number' && Number.isFinite(p.x) ? p.x : 0;
  const y = typeof p.y === 'number' && Number.isFinite(p.y) ? p.y : 0;
  const s = typeof p.scale === 'number' && Number.isFinite(p.scale) ? p.scale : 1;
  return {
    x: Math.round(Math.min(b.maxX, Math.max(b.minX, x))),
    y: Math.round(Math.min(b.maxY, Math.max(b.minY, y))),
    scale: Math.round(Math.min(b.maxScale, Math.max(b.minScale, s)) * 100) / 100,
  };
}

function loadCardLayouts(): CardLayoutMap {
  try {
    const raw = localStorage.getItem(STORAGE_HERO_CARD_LAYOUT_KEY);
    if (!raw) return DEFAULT_LAYOUT_MAP;
    const parsed = JSON.parse(raw) as Partial<CardLayoutMap>;
    return {
      mobile: clampPlacement('mobile', parsed.mobile ?? {}),
      tablet: clampPlacement('tablet', parsed.tablet ?? {}),
      desktop: clampPlacement('desktop', parsed.desktop ?? {}),
    };
  } catch {
    return DEFAULT_LAYOUT_MAP;
  }
}

export function AiToolsHeader({
  projects,
  selectedToolId,
  searchQuery,
  searchInputRef,
  onSearchChange,
  onSelectTool,
  onOpenProject,
}: AiToolsHeaderProps) {
  const trendingDeck = useMemo(() => {
    const gamesWithShots = projects.filter(
      (p) => p.category === 'Game' && Boolean(p.imageUrl)
    );
    const pool =
      gamesWithShots.length >= 5
        ? gamesWithShots
        : [
            ...gamesWithShots,
            ...projects.filter(
              (p) => p.category !== 'Game' && Boolean(p.imageUrl)
            ),
          ];
    const sorted = [...pool].sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0));
    return sorted.slice(0, 6);
  }, [projects]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSwapping, setIsSwapping] = useState(false);
  const [hoverShift, setHoverShift] = useState({ x: 0, y: 0 });
  const [breakpoint, setBreakpoint] = useState<BreakpointKey>(() => getBreakpointKey());
  const isDesktop = breakpoint !== 'mobile';

  const [layouts, setLayouts] = useState<CardLayoutMap>(() => loadCardLayouts());
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [isMovingCard, setIsMovingCard] = useState(false);
  const [isResizingCard, setIsResizingCard] = useState(false);

  const pointerStartRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const swapTimerRef = useRef<number | null>(null);
  const moveStartRef = useRef<{ px: number; py: number; origX: number; origY: number } | null>(null);
  const resizeStartRef = useRef<{ px: number; py: number; origScale: number } | null>(null);

  const currentLayout = layouts[breakpoint];
  const bounds = BREAKPOINT_BOUNDS[breakpoint];
  const hasCustomLayout =
    currentLayout.x !== 0 || currentLayout.y !== 0 || currentLayout.scale !== 1;

  const updateCurrentLayout = useCallback(
    (patch: Partial<CardPlacement>) => {
      setLayouts((prev) => {
        const nextForBp = clampPlacement(breakpoint, { ...prev[breakpoint], ...patch });
        return { ...prev, [breakpoint]: nextForBp };
      });
    },
    [breakpoint]
  );

  const resetCurrentLayout = useCallback(() => {
    setLayouts((prev) => ({
      ...prev,
      [breakpoint]: { ...DEFAULT_PLACEMENT },
    }));
  }, [breakpoint]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HERO_CARD_LAYOUT_KEY, JSON.stringify(layouts));
    } catch {
      // ignore storage errors
    }
  }, [layouts]);

  useEffect(() => {
    const onResize = () => setBreakpoint(getBreakpointKey());
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!isAdjusting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAdjusting(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAdjusting]);

  const count = trendingDeck.length;
  const safeIndex = count > 0 ? ((activeIndex % count) + count) % count : 0;
  const currentProject = trendingDeck[safeIndex] ?? null;

  const goToIndex = useCallback(
    (next: number) => {
      if (count <= 1) return;
      const wrapped = ((next % count) + count) % count;
      setIsSwapping(true);
      setActiveIndex(wrapped);
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
      }
      swapTimerRef.current = window.setTimeout(() => {
        setIsSwapping(false);
        swapTimerRef.current = null;
      }, 280);
    },
    [count]
  );

  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (count <= 1 || isPaused || isDragging || isAdjusting) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const intervalId = window.setInterval(() => {
      if (document.hidden) return;
      goToIndex(safeIndex + 1);
    }, 4200);

    return () => window.clearInterval(intervalId);
  }, [count, isPaused, isDragging, isAdjusting, safeIndex, goToIndex]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button, [data-resize-handle]')) return;
    if (isAdjusting) {
      moveStartRef.current = {
        px: e.clientX,
        py: e.clientY,
        origX: currentLayout.x,
        origY: currentLayout.y,
      };
      setIsMovingCard(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    pointerStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isAdjusting && isMovingCard && moveStartRef.current) {
      const dx = e.clientX - moveStartRef.current.px;
      const dy = e.clientY - moveStartRef.current.py;
      updateCurrentLayout({
        x: moveStartRef.current.origX + dx,
        y: moveStartRef.current.origY + dy,
      });
      return;
    }
    if (!isDragging || !pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      pointerStartRef.current.moved = true;
    }
    setDragOffset({ x: dx, y: dy });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isAdjusting && isMovingCard) {
      setIsMovingCard(false);
      moveStartRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      return;
    }
    if (!isDragging) return;
    const dx = dragOffset.x;
    const wasTap = pointerStartRef.current && !pointerStartRef.current.moved;
    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
    pointerStartRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (dx <= -55 && count > 1) {
      goToIndex(safeIndex + 1);
    } else if (dx >= 55 && count > 1) {
      goToIndex(safeIndex - 1);
    } else if (wasTap && currentProject && !(e.target as HTMLElement).closest('a, button')) {
      onOpenProject(currentProject);
    }
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    resizeStartRef.current = {
      px: e.clientX,
      py: e.clientY,
      origScale: currentLayout.scale,
    };
    setIsResizingCard(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isResizingCard || !resizeStartRef.current) return;
    e.stopPropagation();
    const dx = e.clientX - resizeStartRef.current.px;
    const dy = e.clientY - resizeStartRef.current.py;
    const delta = (dx * 0.55 + dy * 0.55) / 260;
    updateCurrentLayout({
      scale: resizeStartRef.current.origScale + delta,
    });
  };

  const handleResizePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isResizingCard) return;
    e.stopPropagation();
    setIsResizingCard(false);
    resizeStartRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    document.getElementById('wall')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      aria-labelledby="showcase-hero-heading"
      className={`relative w-full overflow-x-clip ${
        isAdjusting ? 'pb-16 sm:pb-16 md:pb-16 lg:pb-16' : 'pb-4 sm:pb-5 md:pb-5 lg:pb-6'
      }`}
    >
      {/* Full-bleed electric-blue animated graph backdrop with rolling wave binary 0/1 separation */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[428px] sm:h-[448px] md:h-[336px] lg:h-[350px] overflow-visible">
        <NightMountainBackdrop />
      </div>

      {/* Main layout aligned cleanly with top logo & Prompt of the Month */}
      <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-5 md:px-8 lg:px-12 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 lg:gap-8 items-start">
        {/* Left: Headline, subtitle, pill search bar, AI tool strip */}
        <div className="md:col-span-6 lg:col-span-6 pt-6 sm:pt-8 md:pt-7 lg:pt-8 pb-1 md:pb-4 flex flex-col justify-start">
          <div className="max-w-[540px]">
            <h1
              id="showcase-hero-heading"
              className="font-display text-[2.35rem] sm:text-[3rem] md:text-[2.15rem] lg:text-[3.2rem] font-extrabold tracking-[-0.035em] leading-[1.06] text-white"
            >
              One great prompt
              <br />
              can build{' '}
              <span className="font-cursive font-bold text-[1.22em] leading-[0.9] tracking-normal text-[#69C8FF] inline-block pr-1.5">
                anything
              </span>
              .
            </h1>

            <p className="hidden sm:block mt-3 text-[15px] sm:text-[16px] text-white/90 font-medium leading-[1.45]">
              Explore what people built. Copy the prompt. Make it yours.
            </p>

            {/* Large crisp white pill search bar with dark circular arrow button */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-4 sm:mt-5 md:mt-3.5 lg:mt-5 relative flex items-center w-full max-w-[510px] h-[52px] md:h-[48px] lg:h-[52px] rounded-full bg-white shadow-[0_12px_34px_-10px_rgba(2,11,36,0.6)] pl-4.5 pr-1.5"
            >
              <Search className="w-4.5 h-4.5 text-[#334155] shrink-0" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Find a prompt, game or creator"
                aria-label="Find a prompt, game or creator"
                className="flex-1 min-w-0 bg-transparent px-3 text-[14.5px] font-medium text-[#0A0F1D] placeholder:text-[#475569] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="p-1.5 mr-1 text-[#64748B] hover:text-[#0A0F1D]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Search prompts"
                className="w-10 h-10 rounded-full bg-[#0A1020] hover:bg-[#17233D] text-white flex items-center justify-center shrink-0 transition-colors"
              >
                <ArrowRight className="w-4.5 h-4.5" />
              </button>
            </form>

            {/* Clean inline official AI tool row with hairline vertical dividers */}
            <div
              role="group"
              aria-label="Filter by AI tool"
              className="relative z-10 mt-5 md:mt-3.5 lg:mt-5 flex flex-wrap items-center gap-x-4 md:gap-x-3 lg:gap-x-4 gap-y-2"
            >
              {FEATURED_AI_TOOLS.map((tool, idx) => {
                const active = selectedToolId === tool.id;
                return (
                  <div key={tool.id} className="inline-flex items-center gap-4 md:gap-3 lg:gap-4">
                    {idx > 0 && (
                      <span aria-hidden="true" className="hidden lg:block h-4 w-px bg-white/30" />
                    )}
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        const next = active ? null : tool.id;
                        onSelectTool(next);
                        if (next) {
                          document.getElementById('wall')?.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 text-[13px] font-semibold transition-all whitespace-nowrap shrink-0 ${
                        active
                          ? 'text-[#69C8FF] scale-[1.03]'
                          : 'text-white/90 hover:text-white'
                      }`}
                    >
                      <ToolEmblem id={tool.id} />
                      <span>{tool.name}</span>
                    </button>
                  </div>
                );
              })}

              {selectedToolId && (
                <button
                  type="button"
                  onClick={() => onSelectTool(null)}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#93C5FD] hover:text-white ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Adjustable, auto-swapping, draggable deck (resize & reposition on mobile, tablet, and desktop) */}
        {currentProject && (
          <div className="md:col-span-6 lg:col-span-6 flex justify-center md:justify-end md:pt-7 lg:pt-8">
            <div
              style={{
                transform: `translate3d(${currentLayout.x}px, ${currentLayout.y}px, 0) scale(${currentLayout.scale})`,
                transformOrigin: 'top center',
                transition:
                  isMovingCard || isResizingCard
                    ? 'none'
                    : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative z-20 w-full max-w-[308px] sm:max-w-[336px] md:max-w-[350px] lg:max-w-[505px] md:mr-4 lg:mr-9 will-change-transform"
            >
              {/* Inner float wrapper kept separate with 3D perspective for clean layered card depth */}
              <div
                style={{ perspective: '1100px', transformStyle: 'preserve-3d' }}
                className={`relative w-full ${
                  isDesktop && !isPaused && !isDragging && !isAdjusting
                    ? 'animate-hero-card-float'
                    : ''
                }`}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => {
                  setIsPaused(false);
                  setHoverShift({ x: 0, y: 0 });
                }}
                onMouseMove={(e) => {
                  if (!isDesktop || isDragging || isAdjusting) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
                  const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
                  setHoverShift({ x: nx, y: ny });
                }}
                onFocusCapture={() => setIsPaused(true)}
                onBlurCapture={() => setIsPaused(false)}
              >
                {/* Blueprint dashed selection frame & corner ticks when Adjust mode is active */}
                {isAdjusting && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2 z-30 rounded-[24px] md:rounded-[20px] border border-dashed border-[#38BDF8] shadow-[0_0_24px_-6px_rgba(56,189,248,0.55)]"
                  >
                    <span className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-[#7DD3FC]" />
                    <span className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-[#7DD3FC]" />
                    <span className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-[#7DD3FC]" />
                  </div>
                )}

                {/* Third card deep in 3D stack (tablet & desktop) */}
                {count > 2 && !isAdjusting && (
                  <div
                    aria-hidden="true"
                    style={{
                      transformOrigin: 'center right',
                      transform: isDesktop
                        ? isDragging
                          ? `translate3d(${50 + Math.min(Math.max(dragOffset.x * 0.06, -10), 10)}px, 24px, -74px) scale(0.93) rotateY(-17deg) rotateZ(6deg)`
                          : `translate3d(${50 - hoverShift.x * 5}px, ${24 - hoverShift.y * 3}px, -74px) scale(0.93) rotateY(${-17 + hoverShift.x * 2.4}deg) rotateZ(6deg)`
                        : 'translate3d(30px, 16px, -52px) scale(0.91) rotateY(-12deg) rotateZ(5.4deg)',
                      transition: isDragging
                        ? 'none'
                        : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease',
                    }}
                    className="hidden md:block pointer-events-none absolute inset-0 rounded-[20px] md:rounded-2xl overflow-hidden bg-[#041028] border border-white/25 opacity-75 shadow-[0_26px_54px_-16px_rgba(2,11,36,0.75)]"
                  >
                    {trendingDeck[(safeIndex + 2) % count]?.imageUrl && (
                      <img
                        src={trendingDeck[(safeIndex + 2) % count].imageUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-full h-full object-cover opacity-70"
                      />
                    )}
                    <div className="absolute inset-0 bg-[#041028]/30" />
                  </div>
                )}

                {/* Second card layered cleanly in 3D depth right behind active card */}
                {count > 1 && !isAdjusting && (
                  <div
                    aria-hidden="true"
                    style={{
                      transformOrigin: 'center right',
                      transform: isDesktop
                        ? isDragging
                          ? `translate3d(${27 + Math.min(Math.max(dragOffset.x * 0.12, -16), 16)}px, 13px, -32px) scale(0.97) rotateY(${-12 + dragOffset.x * 0.025}deg) rotateZ(${3.4 - dragOffset.x * 0.012}deg)`
                          : `translate3d(${27 - hoverShift.x * 3.5}px, ${13 - hoverShift.y * 2.2}px, -32px) scale(0.97) rotateY(${-12 + hoverShift.x * 2}deg) rotateZ(3.4deg)`
                        : isDragging
                          ? `translate3d(${17 + Math.min(Math.max(dragOffset.x * 0.14, -12), 12)}px, 10px, -22px) scale(0.96) rotateY(-8deg) rotateZ(${3.4 - dragOffset.x * 0.016}deg)`
                          : 'translate3d(17px, 10px, -22px) scale(0.96) rotateY(-8deg) rotateZ(3.4deg)',
                      transition: isDragging
                        ? 'none'
                        : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 350ms ease',
                    }}
                    className="pointer-events-none absolute inset-0 rounded-[20px] md:rounded-2xl overflow-hidden bg-[#061530] border border-white/35 opacity-95 shadow-[0_26px_52px_-12px_rgba(2,11,36,0.78),0_0_0_1px_rgba(105,200,255,0.18)]"
                  >
                    {trendingDeck[(safeIndex + 1) % count]?.imageUrl && (
                      <img
                        src={trendingDeck[(safeIndex + 1) % count].imageUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-full h-full object-cover opacity-90"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-br from-[#061530]/15 via-transparent to-[#020B24]/48" />
                  </div>
                )}

                <div
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{
                    transform: isAdjusting
                      ? 'none'
                      : isDesktop
                        ? isDragging
                          ? `translate3d(${dragOffset.x}px, ${dragOffset.y * 0.14}px, 16px) rotate(${dragOffset.x * 0.018}deg)`
                          : `translate3d(${hoverShift.x * 4}px, ${hoverShift.y * 3}px, 16px) perspective(1000px) rotateY(${hoverShift.x * 2}deg) rotateX(${-hoverShift.y * 1.6}deg) rotateZ(-0.6deg)`
                        : isDragging
                          ? `translate3d(${dragOffset.x}px, ${dragOffset.y * 0.16}px, 12px) rotate(${-2 + dragOffset.x * 0.035}deg)`
                          : 'translate3d(0, 0, 12px) rotate(-2deg)',
                    transition:
                      isDragging || isMovingCard
                        ? 'none'
                        : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
                    touchAction: isAdjusting ? 'none' : 'pan-y',
                  }}
                  className={`relative z-10 w-full rounded-[20px] md:rounded-2xl overflow-hidden bg-[#040D21] border border-white/28 shadow-[0_26px_54px_-14px_rgba(2,11,36,0.74),0_4px_16px_rgba(2,11,36,0.3)] aspect-[16/9] md:aspect-auto md:h-[260px] lg:h-[268px] select-none will-change-transform ${
                    isAdjusting
                      ? isMovingCard
                        ? 'cursor-grabbing'
                        : 'cursor-move'
                      : isDragging
                        ? 'cursor-grabbing'
                        : 'cursor-grab'
                  }`}
                >
                  {/* Complete full-bleed banner image */}
                  <div className="relative w-full h-full overflow-hidden bg-[#040D21]">
                    {currentProject.imageUrl && (
                      <img
                        key={currentProject.id}
                        src={currentProject.imageUrl}
                        alt={currentProject.imageAlt ?? currentProject.title}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className={`w-full h-full object-cover transition-all duration-300 ${
                          isSwapping ? 'opacity-80 scale-[1.015]' : 'opacity-100 scale-100'
                        }`}
                      />
                    )}

                    {/* Award / Ranking Badge on top-left */}
                    <div className="absolute top-3 left-3 z-20 pointer-events-none">
                      {safeIndex < 3 ? (
                        <RankMedalBadge rank={safeIndex + 1} size="pill" />
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-[#040D21]/82 backdrop-blur-md border border-[#60B4FF]/40 text-white text-[12.5px] font-extrabold tabular-nums shadow-md">
                          <span>#{safeIndex + 1}</span>
                          <span className="text-[10.5px] font-bold uppercase tracking-wide text-[#93C5FD]">
                            Trending
                          </span>
                        </span>
                      )}
                    </div>

                    {/* Adjust toggle pill (move & resize on mobile, tablet, and desktop) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsAdjusting((prev) => !prev);
                      }}
                      aria-pressed={isAdjusting}
                      aria-label={isAdjusting ? 'Finish adjusting card' : 'Adjust card position and size'}
                      title={isAdjusting ? 'Done adjusting' : 'Move or resize card'}
                      className={`absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full backdrop-blur-md border text-[11px] font-mono font-semibold transition-all shadow-md ${
                        isAdjusting
                          ? 'bg-[#38BDF8] border-[#BAE6FD] text-[#041126]'
                          : 'bg-[#040D21]/78 hover:bg-[#081C44]/92 border-white/25 text-white/95'
                      }`}
                    >
                      {isAdjusting ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
                          <span>Done</span>
                        </>
                      ) : (
                        <>
                          <SlidersHorizontal className="w-3 h-3" />
                          <span>Adjust</span>
                        </>
                      )}
                    </button>

                    {/* Subtle drag-to-move hint overlay while adjusting */}
                    {isAdjusting && (
                      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#041126]/38 backdrop-blur-[1px]">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#041126]/88 border border-[#38BDF8]/55 text-[#E0F2FE] font-mono text-[11px] font-medium shadow-lg">
                          <Move className="w-3.5 h-3.5 text-[#38BDF8]" />
                          <span>Drag to move</span>
                        </span>
                      </div>
                    )}

                    {/* Bottom trending strip & clickable swap dots */}
                    {!isAdjusting && (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#040D21]/90 via-[#040D21]/45 to-transparent"
                        />
                        <div className="absolute bottom-3 inset-x-3 sm:inset-x-3.5 z-10 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#040D21]/72 backdrop-blur-md border border-white/15 text-[11px] sm:text-[11.5px] font-medium text-white/90 whitespace-nowrap">
                            <span className="text-[#69C8FF] font-semibold">
                              #{safeIndex + 1} Trending
                            </span>
                            <span aria-hidden="true" className="hidden lg:inline opacity-50">·</span>
                            <span className="hidden lg:inline truncate">{currentProject.genre ?? currentProject.category}</span>
                            {typeof currentProject.plays === 'number' && currentProject.plays > 0 && (
                              <>
                                <span aria-hidden="true" className="opacity-50">·</span>
                                <span className="inline-flex items-center gap-1 font-semibold text-white tabular-nums shrink-0">
                                  <Play className="w-2.5 h-2.5 fill-white text-white" />
                                  {currentProject.plays.toLocaleString()}
                                </span>
                              </>
                            )}
                          </span>

                          {count > 1 && (
                            <div
                              role="tablist"
                              aria-label="Featured trending games"
                              className="flex items-center gap-1.5 shrink-0"
                            >
                              {trendingDeck.map((item, idx) => {
                                const active = idx === safeIndex;
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    aria-label={`Show ${item.title}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      goToIndex(idx);
                                    }}
                                    className={`h-1.5 rounded-full transition-all duration-300 ${
                                      active
                                        ? 'w-5 bg-[#69C8FF]'
                                        : 'w-1.5 bg-white/50 hover:bg-white/80'
                                    }`}
                                  />
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Bottom-right corner resize handle (mouse & touch) */}
                {isAdjusting && (
                  <button
                    type="button"
                    data-resize-handle="true"
                    onPointerDown={handleResizePointerDown}
                    onPointerMove={handleResizePointerMove}
                    onPointerUp={handleResizePointerUp}
                    onPointerCancel={handleResizePointerUp}
                    aria-label="Drag to resize card"
                    title="Drag to resize"
                    style={{ touchAction: 'none' }}
                    className="absolute -bottom-3 -right-3 z-40 w-8 h-8 rounded-full bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#041126] ring-2 ring-white dark:ring-[#060913] shadow-[0_8px_20px_-4px_rgba(56,189,248,0.85)] flex items-center justify-center cursor-nwse-resize"
                  >
                    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" aria-hidden="true">
                      <path
                        d="M13 3L3 13M13 8L8 13M13 12L12 13"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                )}
              </div>

              {/* Compact monospace Adjust toolbar (live x/y/size readout, snap L/C/R, resize -/+, reset) */}
              {isAdjusting && (
                <div
                  role="toolbar"
                  aria-label="Card position and size controls"
                  className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+12px)] z-40 flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 rounded-full bg-[#041126]/95 backdrop-blur-xl border border-[#38BDF8]/40 text-white shadow-[0_14px_32px_-8px_rgba(2,11,36,0.75)] font-mono text-[10.5px] whitespace-nowrap"
                >
                  <span className="text-[#7DD3FC] tabular-nums pr-1 border-r border-white/15">
                    x:{currentLayout.x} y:{currentLayout.y} · {Math.round(currentLayout.scale * 100)}%
                  </span>

                  <div className="flex items-center gap-0.5 pr-1 border-r border-white/15" aria-label="Align card horizontally">
                    {(['l', 'c', 'r'] as const).map((slot) => {
                      const targetX = bounds.snaps[slot];
                      const active = Math.abs(currentLayout.x - targetX) <= 4;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => updateCurrentLayout({ x: targetX })}
                          aria-label={`Align ${slot === 'l' ? 'left' : slot === 'c' ? 'center' : 'right'}`}
                          className={`w-5 h-5 rounded text-[10px] font-bold uppercase transition-colors ${
                            active
                              ? 'bg-[#38BDF8]/30 text-[#7DD3FC]'
                              : 'text-white/70 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => updateCurrentLayout({ scale: currentLayout.scale - 0.06 })}
                    disabled={currentLayout.scale <= bounds.minScale}
                    aria-label="Shrink card"
                    className="w-5 h-5 rounded inline-flex items-center justify-center text-white/85 hover:bg-white/15 disabled:opacity-35"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCurrentLayout({ scale: currentLayout.scale + 0.06 })}
                    disabled={currentLayout.scale >= bounds.maxScale}
                    aria-label="Enlarge card"
                    className="w-5 h-5 rounded inline-flex items-center justify-center text-white/85 hover:bg-white/15 disabled:opacity-35"
                  >
                    <Plus className="w-3 h-3" />
                  </button>

                  {hasCustomLayout && (
                    <button
                      type="button"
                      onClick={resetCurrentLayout}
                      aria-label="Reset card position and size"
                      title="Reset to default"
                      className="ml-0.5 w-5 h-5 rounded inline-flex items-center justify-center text-[#93C5FD] hover:text-white hover:bg-white/15 border-l border-white/15 pl-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import {
  ChevronUp,
  Gamepad2,
  LayoutGrid,
  Plus,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { ProjectCategory } from '../data/projects';

export type DockFilterMode =
  | 'All'
  | ProjectCategory
  | 'Interactive'
  | 'Community'
  | 'Saved';

interface BottomDockProps {
  activeView: 'discover' | 'showcase' | 'leaderboard';
  activeFilter: DockFilterMode;
  savedCount?: number;
  onSelectFilter: (filter: DockFilterMode) => void;
  onOpenShowcase: () => void;
  onOpenLeaderboard: () => void;
  onOpenSubmit: () => void;
}

interface DockItem {
  id: 'Game' | 'App' | 'Showcase' | 'Leaderboard';
  label: string;
  icon: typeof Gamepad2;
}

const NAV_ITEMS: DockItem[] = [
  { id: 'Showcase', label: 'Showcase', icon: Sparkles },
  { id: 'App', label: 'Apps', icon: LayoutGrid },
  { id: 'Game', label: 'Games', icon: Gamepad2 },
  { id: 'Leaderboard', label: 'Ranking', icon: Trophy },
];

export function BottomDock({
  activeView,
  activeFilter,
  onSelectFilter,
  onOpenShowcase,
  onOpenLeaderboard,
  onOpenSubmit,
}: BottomDockProps) {
  const [mobileCollapsed, setMobileCollapsed] = useState(false);
  const lastScrollYRef = useRef(0);
  const collapsedRef = useRef(false);

  const setCollapsed = (next: boolean) => {
    collapsedRef.current = next;
    setMobileCollapsed(next);
  };

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
      const delta = currentY - lastScrollYRef.current;

      // Only shrink when scrolling down; never auto-expand on scroll up — user must tap the bar.
      if (!collapsedRef.current) {
        if (delta > 28 && currentY > 140) {
          setCollapsed(true);
          lastScrollYRef.current = currentY;
        } else if (delta < 0) {
          lastScrollYRef.current = currentY;
        }
      } else {
        lastScrollYRef.current = currentY;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activeItem =
    NAV_ITEMS.find((item) =>
      item.id === 'Showcase'
        ? activeView === 'showcase'
        : item.id === 'Leaderboard'
          ? activeView === 'leaderboard'
          : activeView === 'discover' && activeFilter === item.id
    ) ?? NAV_ITEMS[2];

  const ActiveIcon = activeItem.icon;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 pointer-events-none flex justify-center px-3 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
      {/* Mobile-only dark liquid glass bar that smoothly morphs into a compact pill on scroll down and expands ONLY on tap */}
      <div className="md:hidden pointer-events-auto relative flex justify-center max-w-full">
        <div
          className={`relative isolate overflow-hidden bg-gradient-to-b from-[#0B162C]/94 via-[#060E1F]/96 to-[#030712]/98 backdrop-blur-[32px] backdrop-saturate-[200%] border border-white/22 shadow-[0_22px_50px_-10px_rgba(0,0,0,0.75),0_6px_18px_-4px_rgba(0,0,0,0.45),inset_0_1.5px_1px_rgba(255,255,255,0.28),inset_0_-1px_1px_rgba(125,211,252,0.16)] transition-[width,height,border-radius,transform,box-shadow] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-[width,height] ${
            mobileCollapsed
              ? 'w-[144px] h-[46px] rounded-full active:scale-95'
              : 'w-[336px] max-w-[calc(100vw-1.5rem)] h-[66px] rounded-[30px]'
          }`}
        >
          {/* Specular liquid glass top curve & hairline reflection */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[48%] rounded-t-[inherit] bg-gradient-to-b from-white/[0.14] via-white/[0.03] to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-7 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent"
          />

          {/* Expanded 4-tab mobile navigation */}
          <nav
            aria-label="Mobile quick bar"
            aria-hidden={mobileCollapsed}
            className={`absolute inset-0 flex items-center justify-between gap-1 p-1.5 transition-[opacity,transform] duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              mobileCollapsed
                ? 'opacity-0 scale-90 pointer-events-none'
                : 'opacity-100 scale-100 delay-75'
            }`}
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.id === 'Showcase'
                  ? activeView === 'showcase'
                  : item.id === 'Leaderboard'
                    ? activeView === 'leaderboard'
                    : activeView === 'discover' && activeFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  tabIndex={mobileCollapsed ? -1 : 0}
                  onClick={() => {
                    if (item.id === 'Showcase') onOpenShowcase();
                    else if (item.id === 'Leaderboard') onOpenLeaderboard();
                    else onSelectFilter(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative z-10 flex flex-col items-center justify-center gap-1 flex-1 min-w-0 h-[54px] rounded-[24px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC]/70 ${
                    isActive
                      ? 'bg-white/[0.18] text-white ring-1 ring-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_6px_16px_-6px_rgba(0,0,0,0.55)]'
                      : 'text-white/88 hover:text-white hover:bg-white/[0.1] active:scale-95'
                  }`}
                >
                  <Icon className={`w-[20px] h-[20px] shrink-0 ${isActive ? 'text-[#BCE6FF]' : ''}`} />
                  <span className="text-[11px] font-semibold leading-none tracking-[-0.01em] truncate">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Collapsed tap-to-expand pill trigger */}
          <button
            type="button"
            tabIndex={mobileCollapsed ? 0 : -1}
            aria-hidden={!mobileCollapsed}
            onClick={() => setCollapsed(false)}
            aria-label={`Expand navigation bar (${activeItem.label} active)`}
            className={`absolute inset-0 z-10 inline-flex items-center justify-center gap-2 px-4 text-white transition-[opacity,transform] duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC]/70 rounded-full ${
              mobileCollapsed
                ? 'opacity-100 scale-100 delay-100 pointer-events-auto'
                : 'opacity-0 scale-105 pointer-events-none'
            }`}
          >
            <ActiveIcon className="w-4 h-4 text-[#BAE6FD] shrink-0" />
            <span className="text-[12.5px] font-semibold tracking-[-0.01em] whitespace-nowrap">
              {activeItem.label}
            </span>
            <ChevronUp className="w-3.5 h-3.5 text-white/80 shrink-0" />
          </button>
        </div>
      </div>

      {/* Tablet & Desktop Apple-inspired Dark Liquid Glass Floating Nav Bar */}
      <nav
        aria-label="Desktop quick bar"
        className="hidden md:flex pointer-events-auto relative isolate items-center gap-1.5 lg:gap-2 p-2 px-2.5 lg:px-3 rounded-[36px] overflow-hidden bg-gradient-to-b from-[#0B162C]/92 via-[#060E1F]/94 to-[#030712]/96 backdrop-blur-[36px] backdrop-saturate-[210%] border border-white/24 shadow-[0_24px_56px_-12px_rgba(0,0,0,0.72),0_6px_20px_-6px_rgba(0,0,0,0.42),inset_0_1.5px_1px_rgba(255,255,255,0.34),inset_0_-1px_1px_rgba(125,211,252,0.18),inset_0_0_24px_rgba(255,255,255,0.04)] max-w-full"
      >
        {/* Specular liquid glass top curve & bounce */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[50%] rounded-t-[inherit] bg-gradient-to-b from-white/[0.15] via-white/[0.04] to-transparent"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 bottom-0 h-px bg-gradient-to-r from-transparent via-[#93C5FD]/45 to-transparent"
        />

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.id === 'Showcase'
              ? activeView === 'showcase'
              : item.id === 'Leaderboard'
                ? activeView === 'leaderboard'
                : activeView === 'discover' && activeFilter === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'Showcase') onOpenShowcase();
                else if (item.id === 'Leaderboard') onOpenLeaderboard();
                else onSelectFilter(item.id);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`relative z-10 flex flex-col items-center justify-center gap-0.5 w-[88px] lg:w-[96px] h-[52px] rounded-[26px] transition-all duration-200 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC]/70 ${
                isActive
                  ? 'bg-white/[0.18] text-white ring-1 ring-white/38 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_6px_16px_-6px_rgba(0,0,0,0.55)]'
                  : 'text-white/88 hover:text-white hover:bg-white/[0.1] active:scale-95'
              }`}
            >
              <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-[#BCE6FF]' : ''}`} />
              <span className="text-[11px] font-semibold leading-none tracking-[-0.01em]">
                {item.label}
              </span>
            </button>
          );
        })}

        <span
          aria-hidden="true"
          className="relative z-10 w-px h-8 bg-white/20 mx-0.5 shrink-0"
        />

        {/* Crisp solid white "+ Submit Prompt" button with dark text & plus icon */}
        <button
          type="button"
          onClick={onOpenSubmit}
          className="relative z-10 inline-flex items-center justify-center gap-2 px-5 h-[50px] rounded-[25px] bg-white hover:bg-[#F1F5F9] active:scale-95 text-[#090D16] text-[13px] font-bold tracking-[-0.01em] shadow-[0_8px_22px_-8px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,1)] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <Plus className="w-4 h-4 text-[#090D16] shrink-0" strokeWidth={2.6} />
          <span>Submit Prompt</span>
        </button>
      </nav>
    </div>
  );
}

import {
  Gamepad2,
  LayoutGrid,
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
}: BottomDockProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 pointer-events-none flex justify-center px-3 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
      <nav
        aria-label="Bottom quick bar"
        className="pointer-events-auto relative isolate flex items-center gap-1 p-1.5 rounded-[30px] sm:rounded-[28px] overflow-hidden bg-gradient-to-b from-[#071A42]/86 via-[#030E28]/84 to-[#010615]/90 backdrop-blur-[28px] backdrop-saturate-[220%] border border-white/25 shadow-[0_20px_46px_-10px_rgba(1,6,22,0.68),0_4px_14px_-4px_rgba(2,10,34,0.38),0_0_24px_-10px_rgba(56,189,248,0.36),inset_0_1.5px_1px_rgba(255,255,255,0.42),inset_0_-1px_1px_rgba(125,211,252,0.28),inset_0_0_20px_rgba(56,189,248,0.14)] max-w-full"
      >
        {/* Liquid Glass internal curved top reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[46%] rounded-t-[inherit] bg-gradient-to-b from-white/[0.16] via-white/[0.04] to-transparent"
        />
        {/* Crisp electric-blue specular rim along top edge */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-7 top-0 h-px bg-gradient-to-r from-transparent via-[#E0F2FE]/95 to-transparent"
        />
        {/* Subtle bottom edge bounce light */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-9 bottom-0 h-px bg-gradient-to-r from-transparent via-[#60B4FF]/65 to-transparent"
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
                if (item.id === 'Showcase') {
                  onOpenShowcase();
                } else if (item.id === 'Leaderboard') {
                  onOpenLeaderboard();
                } else {
                  onSelectFilter(item.id);
                }
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`relative z-10 flex flex-col items-center justify-center gap-1 sm:gap-0.5 w-[78px] sm:w-[76px] h-[54px] sm:h-[48px] rounded-[24px] sm:rounded-[22px] transition-all duration-200 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC]/70 ${
                isActive
                  ? 'bg-white/[0.19] backdrop-blur-md text-white ring-1 ring-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),inset_0_-1px_1px_rgba(56,189,248,0.28),0_6px_16px_-6px_rgba(1,6,22,0.55)]'
                  : 'text-white/90 hover:text-white hover:bg-white/[0.11] active:scale-95'
              }`}
            >
              <span className="relative flex items-center justify-center">
                <Icon
                  className={`w-[20px] h-[20px] sm:w-[17px] sm:h-[17px] drop-shadow-[0_1px_2px_rgba(2,10,34,0.35)] ${
                    isActive ? 'text-[#BCE6FF]' : ''
                  }`}
                />
              </span>
              <span className="text-[11px] sm:text-[10.5px] font-semibold leading-none tracking-[-0.01em] drop-shadow-[0_1px_2px_rgba(2,10,34,0.3)]">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

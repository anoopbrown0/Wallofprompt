import {
  Bookmark,
  Gamepad2,
  Home,
  LayoutGrid,
  Sparkles,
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
  savedCount: number;
  onSelectFilter: (filter: DockFilterMode) => void;
  onOpenShowcase: () => void;
}

interface DockItem {
  id: DockFilterMode | 'Showcase';
  label: string;
  icon: typeof Home;
  hideOnMobile?: boolean;
}

const NAV_ITEMS: DockItem[] = [
  { id: 'All', label: 'Home', icon: Home },
  { id: 'Game', label: 'Games', icon: Gamepad2 },
  { id: 'App', label: 'Apps', icon: LayoutGrid },
  { id: 'Showcase', label: 'Showcase', icon: Sparkles },
  { id: 'Saved', label: 'Saved', icon: Bookmark, hideOnMobile: true },
];

export function BottomDock({
  activeView,
  activeFilter,
  savedCount,
  onSelectFilter,
  onOpenShowcase,
}: BottomDockProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 pointer-events-none flex justify-center px-3 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
      <nav
        aria-label="Bottom quick bar"
        className="pointer-events-auto relative isolate flex items-center gap-1 p-1.5 rounded-[30px] sm:rounded-[28px] overflow-hidden bg-gradient-to-b from-[#06183D]/90 via-[#030D24]/88 to-[#010512]/92 backdrop-blur-[28px] backdrop-saturate-[220%] border border-white/20 shadow-[0_20px_46px_-10px_rgba(1,6,22,0.68),0_4px_14px_-4px_rgba(2,10,34,0.38),0_0_22px_-10px_rgba(56,189,248,0.34),inset_0_1.5px_1px_rgba(255,255,255,0.4),inset_0_-1px_1px_rgba(125,211,252,0.28),inset_0_0_20px_rgba(56,189,248,0.14)] max-w-full"
      >
        {/* Liquid Glass internal curved top reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[44%] rounded-t-[inherit] bg-gradient-to-b from-white/[0.13] via-white/[0.03] to-transparent"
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
              : activeView === 'discover' && activeFilter === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'Showcase') {
                  onOpenShowcase();
                } else {
                  onSelectFilter(item.id);
                }
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`relative z-10 ${
                item.hideOnMobile ? 'hidden sm:flex' : 'flex'
              } flex-col items-center justify-center gap-1 sm:gap-0.5 w-[74px] sm:w-[70px] h-[54px] sm:h-[48px] rounded-[24px] sm:rounded-[22px] transition-all duration-200 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC]/70 ${
                isActive
                  ? 'bg-white/[0.19] backdrop-blur-md text-white ring-1 ring-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),inset_0_-1px_1px_rgba(56,189,248,0.28),0_6px_16px_-6px_rgba(1,6,22,0.55)]'
                  : 'text-white/90 hover:text-white hover:bg-white/[0.11] active:scale-95'
              }`}
            >
              <span className="relative flex items-center justify-center">
                <Icon
                  className={`w-[20px] h-[20px] sm:w-[17px] sm:h-[17px] drop-shadow-[0_1px_2px_rgba(2,10,34,0.35)] ${
                    isActive ? 'text-[#BCE6FF]' : ''
                  } ${isActive && item.id === 'Saved' ? 'fill-current' : ''}`}
                />
                {item.id === 'Saved' && savedCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#2E8BFF] text-white text-[9px] font-bold leading-[14px] text-center tabular-nums shadow-sm ring-1 ring-white/30">
                    {savedCount > 99 ? '99+' : savedCount}
                  </span>
                )}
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

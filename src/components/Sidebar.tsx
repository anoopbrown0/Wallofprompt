import { useEffect } from 'react';
import {
  Bookmark,
  Gamepad2,
  Home,
  LayoutDashboard,
  LayoutGrid,
  Play,
  Plus,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type { ProjectCategory } from '../data/projects';
import { BrandLogo } from './BrandLogo';

export type SidebarFilterMode =
  | 'All'
  | ProjectCategory
  | 'Interactive'
  | 'Community'
  | 'Saved';

interface SidebarProps {
  activeFilter: SidebarFilterMode;
  counts: Record<SidebarFilterMode, number>;
  collapsed: boolean;
  mobileOpen: boolean;
  onSelectFilter: (filter: SidebarFilterMode) => void;
  onOpenSubmit: () => void;
  onJumpToIndex: () => void;
  onCloseMobile: () => void;
  leaderboardActive?: boolean;
}

interface NavItemConfig {
  id: SidebarFilterMode;
  label: string;
  icon: typeof Home;
}

const DISCOVER_ITEMS: NavItemConfig[] = [
  { id: 'All', label: 'Home', icon: Home },
  { id: 'Interactive', label: 'Playable', icon: Play },
  { id: 'Community', label: 'Community', icon: Users },
  { id: 'Saved', label: 'Saved', icon: Bookmark },
];

const CATEGORY_ITEMS: NavItemConfig[] = [
  { id: 'Game', label: 'Games', icon: Gamepad2 },
  { id: 'App', label: 'Apps', icon: LayoutGrid },
  { id: 'Dashboard', label: 'Dashboards', icon: LayoutDashboard },
];

export function Sidebar({
  activeFilter,
  counts,
  collapsed,
  mobileOpen,
  onSelectFilter,
  onOpenSubmit,
  onJumpToIndex,
  onCloseMobile,
  leaderboardActive = false,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const renderNavItem = (item: NavItemConfig) => {
    const Icon = item.icon;
    const isActive = !leaderboardActive && activeFilter === item.id;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectFilter(item.id);
          onCloseMobile();
        }}
        aria-current={isActive ? 'page' : undefined}
        className={`w-full flex items-center justify-between px-3 py-2.5 gap-3 rounded-xl transition-all duration-150 ${
          isActive
            ? 'bg-white/[0.09] text-white border border-white/[0.16]'
            : 'text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white border border-transparent'
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon
            className={`w-[17px] h-[17px] shrink-0 ${
              isActive ? 'text-white' : 'text-[#71717A]'
            }`}
          />
          <span className="text-[13.5px] font-medium truncate">{item.label}</span>
        </span>
        <span
          className={`min-w-[24px] px-1.5 py-0.5 rounded-full text-[11px] font-semibold text-center tabular-nums shrink-0 ${
            isActive ? 'text-white/90' : 'text-[#71717A]'
          }`}
        >
          {counts[item.id]}
        </span>
      </button>
    );
  };

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full justify-between py-4 px-3 gap-4 overflow-y-auto">
      <div className="space-y-5">
        <div className="space-y-0.5">{DISCOVER_ITEMS.map(renderNavItem)}</div>

        <div className="border-t border-white/[0.08] pt-4 space-y-0.5">
          <div className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#71717A]">
            Categories
          </div>
          {CATEGORY_ITEMS.map(renderNavItem)}
        </div>

        <div className="border-t border-white/[0.08] pt-4 space-y-0.5">
          <div className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#71717A]">
            Explore
          </div>
          <button
            type="button"
            onClick={() => {
              onJumpToIndex();
              onCloseMobile();
            }}
            aria-current={leaderboardActive ? 'page' : undefined}
            className={`w-full flex items-center px-3 py-2.5 gap-3 rounded-xl transition-all duration-150 ${
              leaderboardActive
                ? 'bg-white/[0.09] text-white border border-white/[0.16]'
                : 'text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white border border-transparent'
            }`}
          >
            <Trophy
              className={`w-[17px] h-[17px] shrink-0 ${
                leaderboardActive ? 'text-white' : 'text-[#D4D4D8]'
              }`}
            />
            <span className="text-[13.5px] font-medium truncate">Leaderboard</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl p-4 bg-[#121216] border border-white/[0.1] space-y-3 shrink-0">
        <div className="space-y-1">
          <p className="font-display text-[14.5px] font-bold leading-snug text-white">
            Share your best build
          </p>
          <p className="text-[12px] leading-relaxed text-[#A1A1AA]">
            Publish a game, website, app, or dashboard with its original prompt.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onOpenSubmit();
            onCloseMobile();
          }}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-gradient-to-b from-[#F8F3EC] via-[#EAE0CF] to-[#CFC0A8] hover:from-[#FFFFFF] hover:to-[#DECFA9] active:scale-[0.98] text-[#0A0908] text-[13px] font-bold transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]"
        >
          <Plus className="w-4 h-4 stroke-[2.4]" />
          <span>Submit Build</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Sidebar navigation"
        aria-hidden={collapsed}
        className={`hidden lg:block sticky top-16 h-[calc(100vh-4rem)] shrink-0 z-30 bg-[#0B0B0E] overflow-hidden transition-[width,opacity] duration-200 ease-out ${
          collapsed
            ? 'w-0 opacity-0 border-r-0 invisible pointer-events-none'
            : 'w-[232px] opacity-100 border-r border-white/[0.08] visible'
        }`}
      >
        <div className="w-[232px] h-full">{renderSidebarBody()}</div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-[264px] max-w-[84vw] h-full bg-[#0B0B0E] border-r border-white/[0.1] shadow-2xl flex flex-col">
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/[0.08] shrink-0">
              <span className="inline-flex items-center gap-2.5">
                <BrandLogo compact showWordmark={false} />
                <span className="font-display font-bold text-[15.5px] tracking-[-0.03em] text-white">
                  Wall of{' '}
                  <span className="bg-gradient-to-r from-[#F5EFE6] via-[#E5D7C1] to-[#CBB89D] bg-clip-text text-transparent">
                    Prompt
                  </span>
                </span>
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#A1A1AA] hover:text-white hover:bg-white/[0.08] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{renderSidebarBody()}</div>
          </aside>
        </div>
      )}
    </>
  );
}

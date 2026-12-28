import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Gamepad2,
  Heart,
  Layers,
  LayoutGrid,
  Play,
} from 'lucide-react';
import type { ShowcaseProject } from '../data/projects';
import { useIsMobile } from '../hooks/useIsMobile';

type FeaturedTab = 'all' | 'games' | 'apps' | 'websites';

interface FeaturedRankedSectionProps {
  projects: ShowcaseProject[];
  savedIds: string[];
  likedIds?: string[];
  onToggleSave: (id: string) => void;
  onToggleLike?: (id: string) => void;
  onOpenProject: (project: ShowcaseProject) => void;
  onViewAll: () => void;
}

const AVATAR_TONES = [
  'bg-[#1E293B] text-white',
  'bg-[#0F766E] text-white',
  'bg-[#1D4ED8] text-white',
  'bg-[#334155] text-white',
  'bg-[#4338CA] text-white',
];

function formatHandle(author: string): string {
  const cleaned = author.trim().replace(/^@+/, '').replace(/\s+/g, '');
  return `@${cleaned || 'creator'}`;
}

function formatCompactCount(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return value.toLocaleString();
}

export function FeaturedRankedSection({
  projects,
  savedIds,
  likedIds = [],
  onToggleSave,
  onToggleLike,
  onOpenProject,
  onViewAll,
}: FeaturedRankedSectionProps) {
  const [activeTab, setActiveTab] = useState<FeaturedTab>('all');
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const isMobile = useIsMobile();

  const pool = useMemo(() => {
    const withImages = projects.filter((p) => Boolean(p.imageUrl));

    if (activeTab === 'games') {
      return [...withImages]
        .filter((p) => p.category === 'Game')
        .sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || a.title.localeCompare(b.title))
        .slice(0, 8);
    }

    if (activeTab === 'apps') {
      return [...withImages]
        .filter((p) => p.category === 'App')
        .sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || a.title.localeCompare(b.title))
        .slice(0, 8);
    }

    if (activeTab === 'websites') {
      return [...withImages]
        .filter((p) => p.category === 'Dashboard' || p.category === 'App')
        .sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || a.title.localeCompare(b.title))
        .slice(0, 8);
    }

    return [...withImages]
      .sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
      .slice(0, 8);
  }, [projects, activeTab]);

  const items = isMobile
    ? pool.slice(0, mobileExpanded ? 8 : 4)
    : pool.slice(0, 5);
  const canShowMoreMobile = isMobile && !mobileExpanded && pool.length > 4;

  if (items.length === 0) return null;

  const tabs: Array<{ id: FeaturedTab; label: string; icon?: typeof Gamepad2 }> = [
    { id: 'all', label: 'All' },
    { id: 'games', label: 'Games', icon: Gamepad2 },
    { id: 'apps', label: 'Apps', icon: Layers },
    { id: 'websites', label: 'Websites', icon: LayoutGrid },
  ];

  return (
    <section
      id="featured"
      aria-labelledby="featured-heading"
      className="w-full max-w-[1360px] mx-auto px-3 sm:px-5 md:px-8 lg:px-12 pt-2 sm:pt-3 pb-3 sm:pb-5 scroll-mt-16"
    >
      {/* Header matching reference image: bold title left, rounded pills + View all link right */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 mb-2.5 sm:mb-4">
        <h2
          id="featured-heading"
          className="font-display text-[21px] sm:text-[26px] font-extrabold tracking-[-0.03em] text-[#0A0F1D] dark:text-white"
        >
          Featured &amp; Trending
        </h2>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <div role="tablist" aria-label="Filter featured builds" className="flex items-center gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileExpanded(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                    isActive
                      ? 'bg-[#090D16] dark:bg-white text-white dark:text-[#090D16] border-[#090D16] dark:border-white'
                      : 'bg-white dark:bg-[#0F172A] text-[#334155] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-white/15 hover:border-[#94A3B8] dark:hover:border-white/35 hover:text-[#0A0F1D] dark:hover:text-white'
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 pl-2.5 text-[13.5px] font-semibold text-[#0A0F1D] dark:text-white hover:text-[#1D4ED8] dark:hover:text-[#69C8FF] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View all</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Flush 2-column grid on mobile (zero gap), clean spaced grid on tablet/desktop */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-0 sm:gap-4">
        {items.map((project, idx) => {
          const isSaved = savedIds.includes(project.id);
          const isLiked = likedIds.includes(project.id);
          const initial = (project.author.trim()[0] || 'C').toUpperCase();
          const tone = AVATAR_TONES[idx % AVATAR_TONES.length];

          return (
            <article
              key={project.id}
              onClick={() => onOpenProject(project)}
              className="group cursor-pointer flex flex-col gap-0 sm:gap-2.5 border border-black/[0.06] dark:border-white/[0.07] sm:border-0 bg-white dark:bg-[#060913] sm:bg-transparent"
            >
              <div className="relative aspect-[16/10] w-full rounded-none sm:rounded-2xl overflow-hidden bg-[#F1F5F9] dark:bg-[#0F172A]">
                {project.imageUrl && (
                  <img
                    src={project.imageUrl}
                    alt={project.imageAlt ?? project.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSave(project.id);
                  }}
                  aria-label={isSaved ? `Remove ${project.title} from saved` : `Save ${project.title}`}
                  aria-pressed={isSaved}
                  className={`absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center backdrop-blur-md transition-colors ${
                    isSaved
                      ? 'bg-[#090D16]/85 text-white'
                      : 'bg-black/25 hover:bg-black/50 text-white'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isSaved ? 'fill-current' : ''}`} />
                </button>

                {project.category === 'Game' && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 via-black/25 to-transparent"
                    />
                    <div className="absolute inset-x-2 bottom-2 sm:inset-x-2.5 sm:bottom-2.5 flex items-center justify-between gap-1.5 tabular-nums">
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white text-[10.5px] sm:text-[11px] font-semibold leading-none shadow-sm"
                        aria-label={`${(project.plays ?? 0).toLocaleString()} plays`}
                      >
                        <Play className="w-2.5 h-2.5 fill-current shrink-0" aria-hidden="true" />
                        <span>{formatCompactCount(project.plays ?? 0)}</span>
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLike?.(project.id);
                        }}
                        aria-label={isLiked ? `Unlike ${project.title}` : `Like ${project.title}`}
                        aria-pressed={isLiked}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-full backdrop-blur-md border text-[10.5px] sm:text-[11px] font-semibold leading-none transition-all shadow-sm active:scale-95 ${
                          isLiked
                            ? 'bg-rose-500/90 border-rose-300/60 text-white shadow-[0_2px_10px_rgba(244,63,94,0.45)]'
                            : 'bg-black/55 hover:bg-black/75 border-white/15 hover:border-rose-300/50 text-white'
                        }`}
                      >
                        <Heart
                          className={`w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0 ${isLiked ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                        <span>{formatCompactCount(isLiked ? 1 : 0)}</span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-1 sm:space-y-1.5 min-w-0 px-2.5 pt-2 pb-2.5 sm:px-0.5 sm:pt-0 sm:pb-0">
                <h3 className="font-display text-[13.5px] sm:text-[15.5px] font-bold tracking-[-0.02em] leading-snug text-[#0A0F1D] dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-[#69C8FF] transition-colors truncate">
                  {project.title}
                </h3>

                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <span
                    className={`w-4.5 h-4.5 sm:w-5.5 sm:h-5.5 rounded-full inline-flex items-center justify-center text-[9px] sm:text-[10px] font-bold shrink-0 ${tone}`}
                    aria-hidden="true"
                  >
                    {initial}
                  </span>
                  <span className="text-[11.5px] sm:text-[12.5px] text-[#475569] dark:text-[#94A3B8] font-medium truncate">
                    {formatHandle(project.author)}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {canShowMoreMobile && (
        <div className="mt-3 flex justify-center sm:hidden px-3">
          <button
            type="button"
            onClick={() => setMobileExpanded(true)}
            className="inline-flex items-center justify-center px-6 py-2 rounded-full bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-white/15 hover:border-[#090D16]/40 dark:hover:border-white/35 text-[#090D16] dark:text-white text-[13px] font-semibold transition-colors shadow-sm"
          >
            Show More
          </button>
        </div>
      )}
    </section>
  );
}

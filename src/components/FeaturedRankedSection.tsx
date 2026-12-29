import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Gamepad2,
  Layers,
  LayoutGrid,
} from 'lucide-react';
import type { ShowcaseProject } from '../data/projects';
import { useIsMobile } from '../hooks/useIsMobile';
import { ProjectCard } from './ProjectCard';

type FeaturedTab = 'all' | 'games' | 'apps' | 'websites';

interface FeaturedRankedSectionProps {
  projects: ShowcaseProject[];
  featuredIds?: string[];
  sectionMode?: 'Game' | 'App';
  savedIds: string[];
  likedIds?: string[];
  isSiteOwner?: boolean;
  cardScale?: number;
  maxWidthPx?: number;
  paddingXPx?: number;
  onToggleSave: (id: string) => void;
  onToggleLike?: (id: string) => void;
  onOpenProject: (project: ShowcaseProject) => void;
  onViewAll: () => void;
  onAdminSetRank?: (slot: 1 | 2 | 3, projectId: string) => void;
  onAdminEdit?: (project: ShowcaseProject) => void;
  onAdminDelete?: (project: ShowcaseProject) => void;
}

export function FeaturedRankedSection({
  projects,
  featuredIds = [],
  sectionMode = 'Game',
  savedIds,
  likedIds = [],
  isSiteOwner = false,
  cardScale = 1,
  maxWidthPx,
  paddingXPx,
  onToggleSave,
  onToggleLike,
  onOpenProject,
  onViewAll,
  onAdminSetRank,
  onAdminEdit,
  onAdminDelete,
}: FeaturedRankedSectionProps) {
  const [activeTab, setActiveTab] = useState<FeaturedTab>(
    sectionMode === 'App' ? 'websites' : 'games'
  );
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    setActiveTab(sectionMode === 'App' ? 'websites' : 'games');
    setMobileExpanded(false);
  }, [sectionMode]);

  const pool = useMemo(() => {
    const withImages = projects.filter((p) => Boolean(p.imageUrl));
    const applyPins = (list: ShowcaseProject[]) => {
      if (featuredIds.length === 0) return list;
      const byId = new Map(list.map((p) => [p.id, p]));
      const pinned: ShowcaseProject[] = [];
      const seen = new Set<string>();
      for (const id of featuredIds) {
        const hit = byId.get(id);
        if (hit && !seen.has(hit.id)) {
          pinned.push(hit);
          seen.add(hit.id);
        }
      }
      return pinned.length > 0
        ? [...pinned, ...list.filter((p) => !seen.has(p.id))]
        : list;
    };

    if (activeTab === 'games') {
      return applyPins(
        [...withImages]
          .filter((p) => p.category === 'Game')
          .sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || a.title.localeCompare(b.title))
      ).slice(0, 12);
    }

    if (activeTab === 'apps') {
      return applyPins(
        [...withImages]
          .filter((p) => p.category === 'App')
          .sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || a.title.localeCompare(b.title))
      ).slice(0, 12);
    }

    if (activeTab === 'websites') {
      return applyPins(
        [...withImages]
          .filter((p) => p.category === 'Dashboard' || p.category === 'App')
          .sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || a.title.localeCompare(b.title))
      ).slice(0, 12);
    }

    return applyPins(
      [...withImages].sort(
        (a, b) => (b.plays ?? 0) - (a.plays ?? 0) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0)
      )
    ).slice(0, 12);
  }, [projects, activeTab, featuredIds]);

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
      style={{
        maxWidth: maxWidthPx ? `${maxWidthPx}px` : undefined,
        paddingLeft: paddingXPx ? `${paddingXPx}px` : undefined,
        paddingRight: paddingXPx ? `${paddingXPx}px` : undefined,
      }}
      className="w-full max-w-[1920px] mx-auto px-3 sm:px-4 md:px-5 lg:px-6 pt-2 pb-3 md:py-6 scroll-mt-16"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 mb-3 md:mb-4">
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

      {/* 5-column desktop grid with balanced 16-24px gaps */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 xl:gap-5">
        {items.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            isSaved={savedIds.includes(project.id)}
            isLiked={likedIds.includes(project.id)}
            isSiteOwner={isSiteOwner}
            cardScale={cardScale}
            onToggleSave={onToggleSave}
            onToggleLike={onToggleLike}
            onOpen={onOpenProject}
            onAdminSetRank={onAdminSetRank}
            onAdminEdit={onAdminEdit}
            onAdminDelete={onAdminDelete}
          />
        ))}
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

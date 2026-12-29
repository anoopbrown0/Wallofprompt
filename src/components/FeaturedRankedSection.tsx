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
  sectionMode?: 'Game' | 'App';
  savedIds: string[];
  likedIds?: string[];
  onToggleSave: (id: string) => void;
  onToggleLike?: (id: string) => void;
  onOpenProject: (project: ShowcaseProject) => void;
  onViewAll: () => void;
}

export function FeaturedRankedSection({
  projects,
  sectionMode = 'Game',
  savedIds,
  likedIds = [],
  onToggleSave,
  onToggleLike,
  onOpenProject,
  onViewAll,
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

    if (activeTab === 'games') {
      return [...withImages]
        .filter((p) => p.category === 'Game')
        .sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || a.title.localeCompare(b.title))
        .slice(0, 12);
    }

    if (activeTab === 'apps') {
      return [...withImages]
        .filter((p) => p.category === 'App')
        .sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || a.title.localeCompare(b.title))
        .slice(0, 12);
    }

    if (activeTab === 'websites') {
      return [...withImages]
        .filter((p) => p.category === 'Dashboard' || p.category === 'App')
        .sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || a.title.localeCompare(b.title))
        .slice(0, 12);
    }

    return [...withImages]
      .sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
      .slice(0, 12);
  }, [projects, activeTab]);

  const items = isMobile
    ? pool.slice(0, mobileExpanded ? 8 : 4)
    : pool.slice(0, 6);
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
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 mb-3 sm:mb-4">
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

      {/* Responsive 6 -> 5 -> 4 -> 3 -> 2 -> 1 column grid matching main sections */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3.5 lg:gap-4">
        {items.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            isSaved={savedIds.includes(project.id)}
            isLiked={likedIds.includes(project.id)}
            onToggleSave={onToggleSave}
            onToggleLike={onToggleLike}
            onOpen={onOpenProject}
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

import { useMemo } from 'react';
import type { ShowcaseProject } from '../data/projects';
import { getRankMeta, RankMedalBadge } from './RankMedal';

interface ProductOfTheMonthProps {
  projects: ShowcaseProject[];
  featuredIds?: string[];
  sectionMode?: 'Game' | 'App';
  maxWidthPx?: number;
  paddingXPx?: number;
  onOpenProject: (project: ShowcaseProject) => void;
}

const DEFAULT_RING_STYLES = [
  'ring-[#CBD5E1]/85 bg-white dark:ring-white/25 dark:bg-[#0F172A]',
  'ring-[#C4B5FD]/85 bg-[#F5F3FF] dark:ring-[#818CF8]/45 dark:bg-[#1E1B4B]',
];

function formatHandle(author: string): string {
  const cleaned = author.trim().replace(/^@+/, '').replace(/\s+/g, '');
  return `@${cleaned || 'creator'}`;
}

export function ProductOfTheMonth({
  projects,
  featuredIds = [],
  sectionMode = 'Game',
  maxWidthPx,
  paddingXPx,
  onOpenProject,
}: ProductOfTheMonthProps) {
  const isAppsMode = sectionMode === 'App';
  const nominees = useMemo(() => {
    const withMedia = projects.filter((p) => Boolean(p.imageUrl));
    const applyPins = (list: ShowcaseProject[]) => {
      if (featuredIds.length === 0) return list;
      const byId = new Map(withMedia.map((p) => [p.id, p]));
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
    if (isAppsMode) {
      return applyPins(
        withMedia.filter((p) => p.category === 'App' || p.category === 'Dashboard')
      ).slice(0, 5);
    }
    const gameMedia = withMedia.filter((p) => p.category === 'Game');
    const fromPromptShipped = gameMedia.filter((p) => p.source === 'promptshipped');
    const source = fromPromptShipped.length >= 5 ? fromPromptShipped : gameMedia;
    return applyPins(source).slice(0, 5);
  }, [projects, isAppsMode, featuredIds]);

  if (nominees.length === 0) return null;

  return (
    <section
      id="product-of-the-month"
      aria-labelledby="potm-heading"
      style={{
        maxWidth: maxWidthPx ? `${maxWidthPx}px` : undefined,
        paddingLeft: paddingXPx ? `${paddingXPx}px` : undefined,
        paddingRight: paddingXPx ? `${paddingXPx}px` : undefined,
      }}
      className="relative z-10 w-full max-w-[1920px] mx-auto px-3 sm:px-4 md:px-5 lg:px-6 pt-3 pb-3 md:py-6 scroll-mt-16"
    >
      <h2
        id="potm-heading"
        className="font-display text-[21px] sm:text-[26px] font-extrabold tracking-[-0.03em] text-[#0A0F1D] dark:text-white mb-1.5 md:mb-4"
      >
        {isAppsMode ? 'App of the Month!' : 'Prompt of the Month!'}
      </h2>

      {/* Generous vertical padding prevents ring/medal clipping while keeping the row aligned with the container padding */}
      <div className="flex items-start gap-3 sm:gap-7 lg:gap-10 overflow-x-auto no-scrollbar py-2.5 sm:py-3.5 px-1 -mx-1 lg:overflow-visible lg:px-0 lg:mx-0">
        {nominees.map((project, idx) => {
          const rank = idx + 1;
          const rankMeta = getRankMeta(rank);
          const ringStyle =
            rankMeta?.ringClass ??
            DEFAULT_RING_STYLES[(idx - 3) % DEFAULT_RING_STYLES.length];

          return (
            <button
              key={project.id}
              type="button"
              onClick={() => onOpenProject(project)}
              className="group flex flex-col items-center text-center gap-1.5 sm:gap-3 shrink-0 w-[88px] sm:w-[136px] lg:w-[144px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] rounded-2xl py-1.5 px-1"
            >
              <span className="relative block">
                <span
                  className={`block p-[2.5px] sm:p-[3px] rounded-full ring-[2px] sm:ring-[2.5px] shadow-[0_10px_24px_-10px_rgba(15,23,42,0.3)] dark:shadow-[0_10px_28px_-10px_rgba(0,0,0,0.75)] transition-transform duration-300 ease-out group-hover:scale-105 ${ringStyle}`}
                >
                  <span className="block w-[81px] h-[81px] sm:w-[118px] sm:h-[118px] lg:w-[126px] lg:h-[126px] rounded-full overflow-hidden bg-[#0F172A]">
                    {project.imageUrl && (
                      <img
                        src={project.imageUrl}
                        alt={project.imageAlt ?? project.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
                      />
                    )}
                  </span>
                </span>

                {rank <= 3 && (
                  <span className="absolute -bottom-0.5 -right-0.5 z-10 transition-transform duration-300 group-hover:scale-110">
                    <RankMedalBadge rank={rank} size="avatar" />
                  </span>
                )}
              </span>

              <span className="block w-full min-w-0">
                <span className="block text-[14px] font-bold tracking-[-0.015em] leading-snug text-[#0A0F1D] dark:text-white truncate">
                  {project.title}
                </span>
                <span className="block text-[12px] text-[#64748B] dark:text-[#94A3B8] truncate mt-0.5">
                  {formatHandle(project.author)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

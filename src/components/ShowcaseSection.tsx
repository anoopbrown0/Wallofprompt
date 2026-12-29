import { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ExternalLink,
  Gamepad2,
  Layers,
  LayoutGrid,
  Play,
} from 'lucide-react';
import type { ProjectCategory, ShowcaseProject } from '../data/projects';
import { FEATURED_AI_TOOLS, ToolEmblem } from './AiToolsHeader';
import { formatCompactCount, ProjectCard } from './ProjectCard';

interface ShowcaseSectionProps {
  projects: ShowcaseProject[];
  featuredIds?: string[];
  savedIds: string[];
  likedIds?: string[];
  aiIconMode?: 'brand' | 'white' | 'black';
  isSiteOwner?: boolean;
  onToggleSave: (id: string) => void;
  onToggleLike?: (id: string) => void;
  onOpenProject: (project: ShowcaseProject) => void;
  onAdminSetRank?: (slot: 1 | 2 | 3, projectId: string) => void;
  onAdminEdit?: (project: ShowcaseProject) => void;
  onAdminDelete?: (project: ShowcaseProject) => void;
}

type ShowcaseCategory = 'All' | ProjectCategory;

const INITIAL_SHOWCASE_COUNT = 40;
const LOAD_MORE_STEP = 20;

export function ShowcaseSection({
  projects,
  featuredIds = [],
  savedIds,
  likedIds = [],
  aiIconMode = 'brand',
  isSiteOwner = false,
  onToggleSave,
  onToggleLike,
  onOpenProject,
  onAdminSetRank,
  onAdminEdit,
  onAdminDelete,
}: ShowcaseSectionProps) {
  const [category, setCategory] = useState<ShowcaseCategory>('All');
  const [toolFilter, setToolFilter] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<'featured' | 'plays' | 'title'>('featured');
  const [visibleCount, setVisibleCount] = useState(INITIAL_SHOWCASE_COUNT);

  const latestGames = useMemo(() => {
    return projects
      .filter((p) => p.category === 'Game' && Boolean(p.imageUrl))
      .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || (b.plays ?? 0) - (a.plays ?? 0))
      .slice(0, 8);
  }, [projects]);

  const recentApp = useMemo(() => {
    const parseDate = (val: string) => {
      const ts = Date.parse(val);
      return Number.isNaN(ts) ? 0 : ts;
    };
    return (
      projects
        .filter((p) => p.category === 'App' && Boolean(p.imageUrl))
        .sort(
          (a, b) =>
            parseDate(b.released) - parseDate(a.released) ||
            (b.year ?? 0) - (a.year ?? 0) ||
            (b.plays ?? 0) - (a.plays ?? 0)
        )[0] ?? null
    );
  }, [projects]);

  const totalPlays = useMemo(
    () => projects.reduce((sum, p) => sum + (p.plays ?? 0), 0),
    [projects]
  );

  const filtered = useMemo(() => {
    let list = projects.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (toolFilter) {
        const def = FEATURED_AI_TOOLS.find((t) => t.id === toolFilter);
        if (def) {
          const hay = `${p.title} ${p.description} ${p.prompt} ${p.model ?? ''} ${p.genre ?? ''} ${p.category}`.toLowerCase();
          if (!def.keywords.some((kw) => hay.includes(kw))) return false;
        }
      }
      return true;
    });

    if (sortMode === 'plays') {
      list = [...list].sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || a.title.localeCompare(b.title));
    } else if (sortMode === 'title') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else {
      list = [...list].sort((a, b) => {
        const aScore = (a.imageUrl ? 10_000 : 0) + (a.plays ?? 0);
        const bScore = (b.imageUrl ? 10_000 : 0) + (b.plays ?? 0);
        return bScore - aScore;
      });
      if (featuredIds.length > 0) {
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
        if (pinned.length > 0) {
          list = [...pinned, ...list.filter((p) => !seen.has(p.id))];
        }
      }
    }
    return list;
  }, [projects, category, toolFilter, sortMode, featuredIds]);

  const visibleItems = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - visibleCount);

  return (
    <section
      id="showcase"
      aria-labelledby="showcase-section-heading"
      className="w-full max-w-[1920px] mx-auto px-3 sm:px-4 md:px-5 lg:px-6 py-4 md:py-6 scroll-mt-16"
    >
      {/* Compact header + Trending AI tools strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 md:pb-6 border-b border-[#E2E8F0] dark:border-white/[0.08]">
        <div className="space-y-2.5 min-w-0">
          <h1
            id="showcase-section-heading"
            className="font-display text-[1.95rem] sm:text-[2.5rem] lg:text-[2.75rem] font-extrabold tracking-[-0.035em] leading-[1.06] text-[#0A0F1D] dark:text-white"
          >
            Built from a single{' '}
            <span className="font-cursive font-bold text-[1.16em] text-[#0284C7] dark:text-[#7DD3FC]">
              prompt
            </span>
          </h1>

          {/* Trending AI Tools directly at top with official brand logos & clickable filters */}
          <div
            role="group"
            aria-label="Filter showcase by AI tool"
            className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pt-0.5"
          >
            {FEATURED_AI_TOOLS.map((tool) => {
              const active = toolFilter === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setToolFilter((prev) => (prev === tool.id ? null : tool.id));
                    setVisibleCount(INITIAL_SHOWCASE_COUNT);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#090D16] dark:bg-white text-white dark:text-[#090D16] border-transparent shadow-sm'
                      : 'bg-[#F8FAFC] dark:bg-white/[0.05] text-[#1E293B] dark:text-[#E2E8F0] border-[#E2E8F0] dark:border-white/15 hover:border-[#090D16]/40 dark:hover:border-white/35'
                  }`}
                >
                  <ToolEmblem id={tool.id} colorMode={aiIconMode} />
                  <span>{tool.name}</span>
                </button>
              );
            })}
            {toolFilter && (
              <button
                type="button"
                onClick={() => {
                  setToolFilter(null);
                  setVisibleCount(INITIAL_SHOWCASE_COUNT);
                }}
                className="text-[12px] font-semibold text-[#0284C7] dark:text-[#7DD3FC] px-2 hover:underline whitespace-nowrap shrink-0"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Electric-navy stat cards matching Leaderboard styling */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 shrink-0 sm:min-w-[320px] lg:min-w-[360px]">
          <div className="rounded-2xl bg-gradient-to-b from-[#06183D] to-[#040D21] border border-[#38BDF8]/30 px-4 sm:px-5 py-3.5 sm:py-4 shadow-[0_12px_30px_-14px_rgba(2,132,199,0.45)] transition-transform duration-200 hover:-translate-y-0.5">
            <span className="block font-mono text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#BAE6FD]">
              Showcased
            </span>
            <span className="block font-display text-[1.5rem] sm:text-[2rem] font-extrabold tracking-[-0.03em] text-white tabular-nums leading-tight mt-1">
              {projects.length.toLocaleString()}
            </span>
          </div>
          <div
            title={totalPlays.toLocaleString()}
            className="rounded-2xl bg-gradient-to-b from-[#0B162C] to-[#050B18] border border-white/[0.14] px-4 sm:px-5 py-3.5 sm:py-4 shadow-[0_12px_30px_-14px_rgba(2,8,24,0.45)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span className="block font-mono text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#CBD5E1]">
              Total Plays
            </span>
            <span className="block font-display text-[1.5rem] sm:text-[2rem] font-extrabold tracking-[-0.03em] text-white tabular-nums leading-tight mt-1">
              {formatCompactCount(totalPlays)}
            </span>
          </div>
        </div>
      </div>

      {/* Category & Sort toolbar — uniform vertical spacing on tablet & desktop */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 py-3.5 md:py-6">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
          {(['All', 'Game', 'App', 'Dashboard'] as ShowcaseCategory[]).map((cat) => {
            const active = category === cat;
            const label =
              cat === 'All' ? 'All work' : cat === 'Game' ? 'Games' : cat === 'App' ? 'Apps' : 'Dashboards';
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setVisibleCount(INITIAL_SHOWCASE_COUNT);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] sm:text-[12.5px] font-semibold border transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#090D16] dark:bg-white text-white dark:text-[#090D16] border-transparent'
                    : 'bg-white dark:bg-[#0F172A] text-[#334155] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-white/15 hover:border-[#090D16]/40 dark:hover:border-white/35'
                }`}
              >
                {cat === 'All' && <Layers className="w-3.5 h-3.5" />}
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <select
          value={sortMode}
          onChange={(e) => setSortMode(e.target.value as 'featured' | 'plays' | 'title')}
          aria-label="Sort showcase builds"
          className="px-3 py-1.5 text-[12px] sm:text-[12.5px] font-semibold rounded-full bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-white/15 text-[#090D16] dark:text-white focus:outline-none focus:border-[#090D16] dark:focus:border-white/40"
        >
          <option value="featured">Curated</option>
          <option value="plays">Most played</option>
          <option value="title">Title A–Z</option>
        </select>
      </div>

      {/* Tablet & Mobile (< lg): compact horizontal Latest Games strip */}
      {latestGames.length > 0 && (
        <div className="lg:hidden mb-4 md:mb-6">
          <div className="flex items-center justify-between gap-2 mb-2 md:mb-4">
            <h2 className="inline-flex items-center gap-1.5 text-[13px] font-bold tracking-[-0.01em] text-[#0A0F1D] dark:text-white">
              <Gamepad2 className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#7DD3FC]" />
              <span>Latest Games</span>
            </h2>
          </div>
          <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {latestGames.map((game) => (
              <button
                key={`mob-latest-${game.id}`}
                type="button"
                onClick={() => onOpenProject(game)}
                className="shrink-0 w-[168px] text-left group rounded-xl overflow-hidden bg-white dark:bg-[#0B1221] border border-[#E2E8F0] dark:border-white/[0.1] hover:border-[#38BDF8]/60 transition-colors"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#060B17]">
                  {game.imageUrl && (
                    <img
                      src={game.imageUrl}
                      alt={game.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                </div>
                <div className="p-2 flex items-center justify-between gap-1.5">
                  <span className="text-[12px] font-semibold text-[#0A0F1D] dark:text-white truncate">
                    {game.title}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-[#64748B] dark:text-[#94A3B8] tabular-nums shrink-0">
                    <Play className="w-2.5 h-2.5 fill-current" />
                    {formatCompactCount(game.plays ?? 0)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Desktop two-column editorial layout: image-focused main grid + compact Latest Games sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_258px] xl:grid-cols-[minmax(0,1fr)_280px] gap-5 xl:gap-6 items-start">
        <div className="min-w-0">
          {visibleItems.length > 0 ? (
            <>
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 xl:gap-5">
                {visibleItems.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    isSaved={savedIds.includes(project.id)}
                    isLiked={likedIds.includes(project.id)}
                    likeCount={(project.likes ?? 0) + (likedIds.includes(project.id) ? 1 : 0)}
                    isSiteOwner={isSiteOwner}
                    onToggleSave={onToggleSave}
                    onToggleLike={onToggleLike}
                    onOpen={onOpenProject}
                    onAdminSetRank={onAdminSetRank}
                    onAdminEdit={onAdminEdit}
                    onAdminDelete={onAdminDelete}
                  />
                ))}
              </div>

              {remaining > 0 && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-white/15 hover:border-[#090D16]/40 dark:hover:border-white/35 text-[#090D16] dark:text-white text-[13.5px] font-semibold transition-all shadow-sm hover:shadow-md"
                  >
                    <span>
                      Show more ({Math.min(LOAD_MORE_STEP, remaining)} of {remaining} left)
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-[#E2E8F0] dark:border-white/10 bg-white dark:bg-[#0F172A] px-6 py-16 text-center space-y-3">
              <h2 className="font-display text-xl font-bold text-[#0A0F1D] dark:text-white">
                No showcase builds match those filters
              </h2>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setToolFilter(null);
                  setVisibleCount(INITIAL_SHOWCASE_COUNT);
                }}
                className="px-5 py-2.5 rounded-full bg-[#090D16] dark:bg-white text-white dark:text-[#090D16] text-[13px] font-bold"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>

        {/* Desktop right sticky compact Latest Games sidebar */}
        {latestGames.length > 0 && (
          <aside
            aria-label="Latest games"
            className="hidden lg:block sticky top-20 space-y-2.5 pl-4 border-l border-[#E2E8F0] dark:border-white/[0.08]"
          >
            <div className="flex items-center justify-between gap-2 pb-1">
              <h2 className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-[#0A0F1D] dark:text-white">
                <Gamepad2 className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#7DD3FC]" />
                <span>Latest Games</span>
              </h2>
            </div>

            <div className="space-y-1.5">
              {latestGames.map((game) => (
                <button
                  key={`side-latest-${game.id}`}
                  type="button"
                  onClick={() => onOpenProject(game)}
                  className="w-full group flex items-center gap-2.5 p-1.5 rounded-xl text-left hover:bg-[#F1F5F9] dark:hover:bg-white/[0.06] transition-colors"
                >
                  <div className="w-[68px] aspect-[16/10] rounded-lg overflow-hidden bg-[#060B17] shrink-0">
                    {game.imageUrl && (
                      <img
                        src={game.imageUrl}
                        alt={game.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-bold text-[#0A0F1D] dark:text-white group-hover:text-[#0284C7] dark:group-hover:text-[#7DD3FC] truncate transition-colors">
                      {game.title}
                    </p>
                    <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] tabular-nums mt-0.5">
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>{formatCompactCount(game.plays ?? 0)} plays</span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </aside>
        )}
      </div>

      {/* Dedicated full-width Recent App spotlight section */}
      {recentApp && (
        <div
          id="recent-app"
          className="mt-6 md:mt-8 pt-6 md:pt-8 border-t border-[#E2E8F0] dark:border-white/[0.08]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2 text-[#0284C7] dark:text-[#7DD3FC]">
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span className="text-[11.5px] font-bold uppercase tracking-[0.14em]">
                Recent App
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              <Calendar className="w-3.5 h-3.5" />
              <span>{recentApp.released}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center rounded-2xl border border-[#E2E8F0] dark:border-white/[0.1] bg-[#F8FAFC] dark:bg-[#0B1221] p-4 sm:p-5 lg:p-6">
            <button
              type="button"
              onClick={() => onOpenProject(recentApp)}
              className="lg:col-span-7 group relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#060B17] border border-[#E2E8F0] dark:border-white/[0.08] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              {recentApp.imageUrl && (
                <img
                  src={recentApp.imageUrl}
                  alt={recentApp.imageAlt ?? recentApp.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              )}
            </button>

            <div className="lg:col-span-5 flex flex-col gap-3.5 min-w-0">
              <div>
                <h2 className="font-display text-[1.6rem] sm:text-[2rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#0A0F1D] dark:text-white">
                  {recentApp.title}
                </h2>
                <p className="text-[13px] font-medium text-[#64748B] dark:text-[#94A3B8] mt-1">
                  by {recentApp.author}
                  {recentApp.genre ? ` · ${recentApp.genre}` : ''}
                </p>
              </div>

              <p className="text-[14px] sm:text-[14.5px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                {recentApp.description}
              </p>

              {/* Key facts row */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                {recentApp.model && (
                  <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-white/[0.08] px-3 py-2">
                    <span className="block text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                      Built with
                    </span>
                    <span className="block text-[13px] font-bold text-[#0A0F1D] dark:text-white truncate mt-0.5">
                      {recentApp.model}
                    </span>
                  </div>
                )}
                <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-white/[0.08] px-3 py-2">
                  <span className="block text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                    Prompt
                  </span>
                  <span className="block text-[13px] font-bold text-[#0A0F1D] dark:text-white tabular-nums mt-0.5">
                    {recentApp.promptWords} words
                  </span>
                </div>
                {(recentApp.plays ?? 0) > 0 && (
                  <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-white/[0.08] px-3 py-2">
                    <span className="block text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-[#94A3B8]">
                      Plays / Saves
                    </span>
                    <span className="block text-[13px] font-bold text-[#0A0F1D] dark:text-white tabular-nums mt-0.5">
                      {formatCompactCount(recentApp.plays ?? 0)}
                    </span>
                  </div>
                )}
              </div>

              {recentApp.highlights.length > 0 && (
                <ul className="flex flex-wrap gap-1.5 pt-0.5">
                  {recentApp.highlights.slice(0, 4).map((item) => (
                    <li
                      key={item}
                      className="px-2.5 py-1 rounded-full bg-white dark:bg-white/[0.06] border border-[#E2E8F0] dark:border-white/[0.1] text-[11.5px] font-medium text-[#334155] dark:text-[#CBD5E1]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenProject(recentApp)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#090D16] dark:bg-white hover:bg-[#1E293B] dark:hover:bg-[#E2E8F0] text-white dark:text-[#090D16] text-[13px] font-bold transition-colors"
                >
                  <span>View details &amp; prompt</span>
                </button>
                {recentApp.websiteUrl && (
                  <a
                    href={recentApp.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-white dark:bg-white/[0.08] border border-[#E2E8F0] dark:border-white/15 hover:border-[#090D16]/40 dark:hover:border-white/35 text-[#090D16] dark:text-white text-[13px] font-semibold transition-colors"
                  >
                    <span>Visit app</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

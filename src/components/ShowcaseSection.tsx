import { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Flame,
  Heart,
  Layers,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { ProjectCategory, ShowcaseProject } from '../data/projects';
import { FEATURED_AI_TOOLS, ToolEmblem } from './AiToolsHeader';
import { ProceduralVisual } from './ProceduralVisual';

interface ShowcaseSectionProps {
  projects: ShowcaseProject[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onOpenProject: (project: ShowcaseProject) => void;
}

type HypeReaction = 'like' | 'impressive' | 'mindblown';

type ShowcaseCategory = 'All' | ProjectCategory;

const HYPE_STORAGE_KEY = 'wall_of_prompt_hypes';
const INITIAL_SHOWCASE_COUNT = 18;
const LOAD_MORE_STEP = 18;

const REACTION_META: Array<{
  id: HypeReaction;
  label: string;
  icon: typeof Heart;
  activeClass: string;
}> = [
  {
    id: 'like',
    label: 'Like',
    icon: Heart,
    activeClass:
      'bg-rose-500/12 border-rose-500/40 text-rose-600 dark:text-rose-300 dark:bg-rose-500/18',
  },
  {
    id: 'impressive',
    label: 'Impressive',
    icon: Flame,
    activeClass:
      'bg-amber-500/12 border-amber-500/40 text-amber-700 dark:text-amber-300 dark:bg-amber-500/18',
  },
  {
    id: 'mindblown',
    label: 'Mind-blowing',
    icon: Zap,
    activeClass:
      'bg-sky-500/12 border-sky-500/45 text-sky-700 dark:text-sky-300 dark:bg-sky-500/20',
  },
];

function formatHandle(author: string): string {
  const cleaned = author.trim().replace(/^@+/, '').replace(/\s+/g, '');
  return `@${cleaned || 'creator'}`;
}

export function ShowcaseSection({
  projects,
  savedIds,
  onToggleSave,
  onOpenProject,
}: ShowcaseSectionProps) {
  const [category, setCategory] = useState<ShowcaseCategory>('All');
  const [toolFilter, setToolFilter] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<'featured' | 'plays' | 'title'>('featured');
  const [visibleCount, setVisibleCount] = useState(INITIAL_SHOWCASE_COUNT);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [heroShift, setHeroShift] = useState({ x: 0, y: 0 });
  const [hypes, setHypes] = useState<Record<string, HypeReaction[]>>(() => {
    try {
      const raw = localStorage.getItem(HYPE_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, HypeReaction[]>) : {};
    } catch {
      return {};
    }
  });

  const toggleReaction = (e: React.MouseEvent, projectId: string, reaction: HypeReaction) => {
    e.stopPropagation();
    setHypes((prev) => {
      const current = prev[projectId] ?? [];
      const nextList = current.includes(reaction)
        ? current.filter((r) => r !== reaction)
        : [...current, reaction];
      const next = { ...prev, [projectId]: nextList };
      try {
        localStorage.setItem(HYPE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleCopyPrompt = async (e: React.MouseEvent, project: ShowcaseProject) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(project.prompt);
      setCopiedId(project.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === project.id ? null : prev));
      }, 1500);
    } catch {
      setCopiedId(null);
    }
  };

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
      // Curated showcase puts visual-rich, played builds first
      list = [...list].sort((a, b) => {
        const aScore = (a.imageUrl ? 10_000 : 0) + (a.plays ?? 0);
        const bScore = (b.imageUrl ? 10_000 : 0) + (b.plays ?? 0);
        return bScore - aScore;
      });
    }
    return list;
  }, [projects, category, toolFilter, sortMode]);

  const visibleItems = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - visibleCount);
  const hypedTotal = useMemo(
    () => Object.values(hypes).reduce((sum, list) => sum + list.length, 0),
    [hypes]
  );

  return (
    <section
      id="showcase"
      aria-labelledby="showcase-section-heading"
      className="w-full max-w-[1360px] mx-auto px-3 sm:px-5 md:px-8 lg:px-12 py-6 sm:py-9 scroll-mt-16"
    >
      {/* Editorial Showcase Hero */}
      <div
        onMouseMove={(e) => {
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          setHeroShift({ x: nx, y: ny });
        }}
        onMouseLeave={() => setHeroShift({ x: 0, y: 0 })}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#020B24] via-[#041538] to-[#020A1E] border border-[#2E8BFF]/25 p-5 sm:p-8 lg:p-10 mb-6 sm:mb-8 shadow-[0_24px_60px_-24px_rgba(2,10,34,0.75)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(56, 189, 248, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.16) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            maskImage:
              'radial-gradient(ellipse 80% 75% at 75% 20%, #000 0%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 75% at 75% 20%, #000 0%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-8 w-80 h-80 rounded-full bg-[#1D6BFF]/24 blur-[110px]"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-[640px]">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#69C8FF] mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curated Showcase</span>
            </span>
            <h1
              id="showcase-section-heading"
              className="font-display text-[2rem] sm:text-[2.85rem] font-extrabold tracking-[-0.035em] leading-[1.08] text-white"
            >
              What builders are{' '}
              <span className="font-cursive font-bold text-[1.18em] text-[#69C8FF]">
                shipping
              </span>
            </h1>
            <p className="mt-3 text-[14px] sm:text-[15.5px] text-[#BBD4FA]/88 leading-relaxed">
              Live experiments, playable games, apps, and UI concepts crafted from a single prompt.
              Hype your favorites, inspect the prompt, or open the build live.
            </p>
          </div>

          {/* Enlarged floating parallax Showcase metrics */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 shrink-0 lg:min-w-[330px]">
            <div
              style={{
                transform: `translate3d(${heroShift.x * 7}px, ${heroShift.y * 5}px, 0)`,
                transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <div className="animate-stat-float rounded-2xl bg-gradient-to-br from-white/[0.10] to-white/[0.04] border border-white/[0.16] px-4 py-3.5 sm:px-6 sm:py-5 backdrop-blur-md shadow-[0_18px_40px_-18px_rgba(2,10,34,0.8)]">
                <p className="text-[10.5px] sm:text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#93C5FD]">
                  Showcased
                </p>
                <p className="font-display text-[2.2rem] sm:text-[3rem] lg:text-[3.4rem] font-black leading-none tracking-[-0.04em] text-white tabular-nums mt-1.5">
                  {projects.length.toLocaleString()}
                </p>
              </div>
            </div>

            <div
              style={{
                transform: `translate3d(${heroShift.x * -6}px, ${heroShift.y * 7}px, 0)`,
                transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <div className="animate-stat-float-delayed rounded-2xl bg-gradient-to-br from-[#38BDF8]/[0.16] to-[#1D6BFF]/[0.06] border border-[#69C8FF]/30 px-4 py-3.5 sm:px-6 sm:py-5 backdrop-blur-md shadow-[0_18px_40px_-18px_rgba(14,165,233,0.45)]">
                <p className="text-[10.5px] sm:text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#BAE6FD]">
                  Your hypes
                </p>
                <p className="font-display text-[2.2rem] sm:text-[3rem] lg:text-[3.4rem] font-black leading-none tracking-[-0.04em] text-[#7DD3FC] tabular-nums mt-1.5">
                  {hypedTotal}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category & Tool Tag Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-2">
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
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12.5px] font-semibold border transition-all whitespace-nowrap ${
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

          <span aria-hidden="true" className="hidden sm:block h-5 w-px bg-[#E2E8F0] dark:bg-white/15 mx-1" />

          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar max-w-full">
            {FEATURED_AI_TOOLS.map((tool) => {
              const active = toolFilter === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => {
                    setToolFilter((prev) => (prev === tool.id ? null : tool.id));
                    setVisibleCount(INITIAL_SHOWCASE_COUNT);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-[11.5px] sm:text-[12px] font-semibold border transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1D6BFF] text-white border-transparent shadow-sm'
                      : 'bg-[#F8FAFC] dark:bg-white/[0.04] text-[#475569] dark:text-[#94A3B8] border-[#E2E8F0] dark:border-white/12 hover:text-[#0A0F1D] dark:hover:text-white'
                  }`}
                >
                  <ToolEmblem id={tool.id} />
                  <span>{tool.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <select
          value={sortMode}
          onChange={(e) => setSortMode(e.target.value as 'featured' | 'plays' | 'title')}
          aria-label="Sort showcase builds"
          className="self-start lg:self-auto px-3.5 py-2 text-[12.5px] font-semibold rounded-full bg-white dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-white/15 text-[#090D16] dark:text-white focus:outline-none focus:border-[#090D16] dark:focus:border-white/40"
        >
          <option value="featured">Curated</option>
          <option value="plays">Most played</option>
          <option value="title">Title A–Z</option>
        </select>
      </div>

      {/* Editorial Bento Showcase Grid */}
      {visibleItems.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
            {visibleItems.map((project, idx) => {
              const isSpotlight = idx === 0 && category === 'All' && !toolFilter;
              const isSaved = savedIds.includes(project.id);
              const myReactions = hypes[project.id] ?? [];
              const isCopied = copiedId === project.id;

              return (
                <article
                  key={project.id}
                  onClick={() => onOpenProject(project)}
                  className="group cursor-pointer rounded-xl sm:rounded-2xl border border-[#E2E8F0] dark:border-white/[0.1] bg-white dark:bg-[#0B1221] hover:border-[#38BDF8]/55 dark:hover:border-[#38BDF8]/50 hover:shadow-[0_18px_40px_-18px_rgba(2,10,34,0.28)] dark:hover:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.7)] transition-all duration-200 overflow-hidden flex flex-col"
                >
                  {/* Visual Preview */}
                  <div className="relative overflow-hidden bg-[#0F172A] shrink-0 aspect-[16/10] w-full">
                    {project.imageUrl ? (
                      <img
                        src={project.imageUrl}
                        alt={project.imageAlt ?? project.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <ProceduralVisual variant={project.proceduralVariant ?? 'monolith-grid'} />
                    )}

                    <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/45 to-transparent" />

                    <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 right-11 sm:right-12 flex items-center gap-1.5 min-w-0">
                      <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-black/55 backdrop-blur-md text-[10px] sm:text-[11px] font-semibold text-white border border-white/15 truncate">
                        {project.genre ?? project.category}
                      </span>
                      {isSpotlight && (
                        <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-[#1D6BFF]/90 backdrop-blur-md text-[11px] font-bold text-white shrink-0">
                          Featured
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave(project.id);
                      }}
                      aria-label={isSaved ? `Remove ${project.title} from saved` : `Save ${project.title}`}
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors ${
                        isSaved
                          ? 'bg-[#090D16]/85 border-white/30 text-white'
                          : 'bg-black/35 border-white/20 hover:bg-black/60 text-white'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                    </button>

                    {typeof project.plays === 'number' && project.plays > 0 && (
                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-[11.5px] font-semibold text-white tabular-nums border border-white/15">
                        <Play className="w-2.5 h-2.5 fill-current" />
                        {project.plays.toLocaleString()}
                      </span>
                    )}
                  </div>

                  {/* Card Info & Interactive Hype Bar */}
                  <div className="flex-1 min-w-0 p-4 sm:p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-[12px] text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#0F172A] dark:bg-[#1D6BFF] text-white text-[10px] font-bold shrink-0">
                          {(project.author.trim()[0] || 'C').toUpperCase()}
                        </span>
                        <span className="truncate font-medium">{formatHandle(project.author)}</span>
                      </div>

                      <h2
                        className={`font-display font-bold tracking-[-0.025em] text-[#0A0F1D] dark:text-white leading-snug ${
                          isSpotlight ? 'text-[22px] sm:text-[24px]' : 'text-[17px]'
                        } truncate`}
                      >
                        {project.title}
                      </h2>

                      <p
                        className={`hidden sm:block text-[13px] text-[#475569] dark:text-[#94A3B8] mt-1.5 leading-relaxed ${
                          isSpotlight ? 'line-clamp-3' : 'line-clamp-2'
                        }`}
                      >
                        {project.description}
                      </p>
                    </div>

                    {/* Interactive Hype Reactions + Prompt/Play Actions */}
                    <div className="space-y-2 sm:space-y-3 pt-2.5 sm:pt-3 border-t border-[#F1F5F9] dark:border-white/[0.08]">
                      <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
                        {REACTION_META.map((r) => {
                          const Icon = r.icon;
                          const active = myReactions.includes(r.id);
                          return (
                            <button
                              key={r.id}
                              type="button"
                              aria-pressed={active}
                              onClick={(e) => toggleReaction(e, project.id, r.id)}
                              className={`inline-flex items-center gap-1 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11.5px] font-semibold border transition-all active:scale-95 ${
                                active
                                  ? r.activeClass
                                  : 'bg-[#F8FAFC] dark:bg-white/[0.04] border-[#E2E8F0] dark:border-white/[0.1] text-[#475569] dark:text-[#CBD5E1] hover:border-[#94A3B8] dark:hover:border-white/25'
                              }`}
                            >
                              <Icon className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${active ? 'fill-current' : ''}`} />
                              <span className="hidden sm:inline">{r.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          onClick={(e) => void handleCopyPrompt(e, project)}
                          className="flex-1 min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg sm:rounded-xl bg-[#F8FAFC] dark:bg-white/[0.06] hover:bg-[#F1F5F9] dark:hover:bg-white/[0.12] border border-[#E2E8F0] dark:border-white/[0.12] text-[11px] sm:text-[12px] font-semibold text-[#0A0F1D] dark:text-white transition-colors"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-500 shrink-0" />
                              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                              <span className="truncate">
                                Copy<span className="hidden sm:inline"> prompt</span>
                              </span>
                            </>
                          )}
                        </button>
                        {project.websiteUrl && (
                          <a
                            href={project.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-lg sm:rounded-xl bg-[#090D16] dark:bg-white hover:bg-[#1E293B] dark:hover:bg-[#E0F2FE] text-white dark:text-[#041232] text-[11px] sm:text-[12px] font-bold transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>Play</span>
                            <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {remaining > 0 && (
            <div className="mt-7 flex justify-center">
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
            }}
            className="px-5 py-2.5 rounded-full bg-[#090D16] dark:bg-white text-white dark:text-[#090D16] text-[13px] font-bold"
          >
            Reset filters
          </button>
        </div>
      )}
    </section>
  );
}

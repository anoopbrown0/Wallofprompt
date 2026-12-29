import { useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  ExternalLink,
  Gamepad2,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { ShowcaseProject } from '../data/projects';
import { formatCompactCount } from './ProjectCard';

interface LeaderboardProps {
  projects: ShowcaseProject[];
  onOpenProject: (project: ShowcaseProject) => void;
}

const INITIAL_COUNT = 15;
const LOAD_STEP = 20;

export function Leaderboard({ projects, onOpenProject }: LeaderboardProps) {
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const allGames = useMemo(() => {
    return projects
      .filter((p) => p.category === 'Game')
      .sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0) || a.title.localeCompare(b.title));
  }, [projects]);

  const topGenres = useMemo(() => {
    const counts = new Map<string, number>();
    for (const g of allGames) {
      const label = (g.genre ?? 'Other').trim();
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name]) => name);
  }, [allGames]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const rankedGames = useMemo(() => {
    const byGenre =
      selectedGenre === 'All'
        ? allGames
        : allGames.filter((g) => (g.genre ?? 'Other').trim() === selectedGenre);

    if (!normalizedQuery) return byGenre;

    return byGenre.filter((g) => {
      const haystack = [
        g.title,
        g.author,
        g.genre ?? '',
        g.model ?? '',
        g.description ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [allGames, selectedGenre, normalizedQuery]);

  const maxPlays = rankedGames[0]?.plays ?? 1;
  const totalPlays = useMemo(
    () => rankedGames.reduce((sum, g) => sum + (g.plays ?? 0), 0),
    [rankedGames]
  );
  const totalWithPlays = rankedGames.filter((g) => (g.plays ?? 0) > 0).length;

  const isSearching = normalizedQuery.length > 0;
  const podiumGames = isSearching ? [] : rankedGames.slice(0, 3);
  const listGames = isSearching
    ? rankedGames.slice(0, visibleCount)
    : rankedGames.slice(3, visibleCount);
  const remainingCount = Math.max(0, rankedGames.length - visibleCount);
  const canCollapse = visibleCount > INITIAL_COUNT;

  // Diverse fresh game suggestions at the bottom (prefer distinct genres & skip top 3 podium)
  const suggestedGames = useMemo(() => {
    const topIds = new Set(allGames.slice(0, 3).map((g) => g.id));
    const pool = allGames.filter((g) => Boolean(g.imageUrl) && !topIds.has(g.id));
    const picked: ShowcaseProject[] = [];
    const seenGenres = new Set<string>();

    for (const g of pool) {
      const genre = (g.genre ?? 'Other').trim();
      if (!seenGenres.has(genre)) {
        seenGenres.add(genre);
        picked.push(g);
        if (picked.length === 8) return picked;
      }
    }

    for (const g of pool) {
      if (!picked.some((p) => p.id === g.id)) {
        picked.push(g);
        if (picked.length === 8) break;
      }
    }
    return picked;
  }, [allGames]);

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

  if (allGames.length === 0) return null;

  const podiumOrderClass = (rank: number) => {
    if (rank === 1) return 'order-1 md:order-2 md:-translate-y-3 md:scale-[1.03] z-10';
    if (rank === 2) return 'order-2 md:order-1 md:translate-y-2';
    return 'order-3 md:order-3 md:translate-y-3';
  };

  return (
    <section
      id="leaderboard"
      className="relative w-full scroll-mt-16 pb-16 sm:pb-20 bg-white dark:bg-[#060913]"
    >
      {/* Hero banner matching site navy palette */}
      <div className="relative w-full overflow-x-clip bg-gradient-to-b from-[#040D21] via-[#06183D] to-[#081F50] border-b border-white/[0.1] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_78%_15%,rgba(56,189,248,0.16),transparent_65%)]"
        />
        <div className="relative z-10 w-full max-w-[1920px] mx-auto px-3 sm:px-4 md:px-5 lg:px-6 py-5 md:py-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            {/* Left: Heading + Search Bar */}
            <div className="max-w-[540px] w-full">
              <h1 className="flex items-center gap-3 font-display text-[2rem] sm:text-[2.65rem] font-extrabold tracking-[-0.035em] text-white leading-[1.08]">
                <span className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white/[0.08] border border-white/[0.16] shrink-0">
                  <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-[#7DD3FC]" />
                </span>
                <span>Leaderboard</span>
              </h1>
              <p className="text-[14.5px] sm:text-[15.5px] text-[#CBD5E1] font-medium mt-2.5">
                Top community-built games ranked by total plays.
              </p>

              {/* Pill search bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  document
                    .getElementById('leaderboard-results')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-5 relative flex items-center w-full max-w-[510px] h-[50px] sm:h-[52px] rounded-full bg-white shadow-[0_12px_30px_-14px_rgba(0,0,0,0.55)] pl-4.5 pr-1.5"
              >
                <Search className="w-4.5 h-4.5 text-[#334155] shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(INITIAL_COUNT);
                  }}
                  placeholder="Search games, creators or genres"
                  aria-label="Search leaderboard games"
                  className="flex-1 min-w-0 bg-transparent px-3 text-[14.5px] font-medium text-[#0A0F1D] placeholder:text-[#475569] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setVisibleCount(INITIAL_COUNT);
                    }}
                    aria-label="Clear leaderboard search"
                    className="p-1.5 mr-1 text-[#64748B] hover:text-[#0A0F1D]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Search games"
                  className="w-10 h-10 rounded-full bg-[#090D16] hover:bg-[#1E293B] text-white flex items-center justify-center shrink-0 transition-colors"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Right: Clean large neutral/sky stat tiles (no sparks, no gold) */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 lg:min-w-[490px]">
              <div
                title={totalPlays.toLocaleString()}
                className="rounded-2xl bg-white/[0.07] border border-white/[0.14] px-3.5 sm:px-4 py-3 sm:py-3.5 backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5"
              >
                <span className="block font-mono text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#BAE6FD]">
                  Total Plays
                </span>
                <span className="block font-display text-[1.45rem] sm:text-[1.95rem] font-extrabold tracking-[-0.03em] text-white tabular-nums leading-tight mt-1">
                  {formatCompactCount(totalPlays)}
                </span>
              </div>
              <div className="rounded-2xl bg-white/[0.06] border border-white/[0.12] px-3.5 sm:px-4 py-3 sm:py-3.5 backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5">
                <span className="block font-mono text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#CBD5E1]">
                  Total Games
                </span>
                <span className="block font-display text-[1.45rem] sm:text-[1.95rem] font-extrabold tracking-[-0.03em] text-white tabular-nums leading-tight mt-1">
                  {rankedGames.length.toLocaleString()}
                </span>
              </div>
              <div className="rounded-2xl bg-white/[0.06] border border-white/[0.12] px-3.5 sm:px-4 py-3 sm:py-3.5 backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5">
                <span className="block font-mono text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#CBD5E1]">
                  Rank Pool
                </span>
                <span className="block font-display text-[1.45rem] sm:text-[1.95rem] font-extrabold tracking-[-0.03em] text-white tabular-nums leading-tight mt-1">
                  {totalWithPlays.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Genre filter pills sitting cleanly on the dark banner */}
          {topGenres.length > 0 && (
            <div
              role="tablist"
              aria-label="Filter leaderboard by genre"
              className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            >
              {['All', ...topGenres].map((genre) => {
                const active = selectedGenre === genre;
                return (
                  <button
                    key={genre}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setSelectedGenre(genre);
                      setVisibleCount(INITIAL_COUNT);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-all whitespace-nowrap shrink-0 border ${
                      active
                        ? 'bg-white text-[#060913] border-transparent shadow-[0_6px_18px_-6px_rgba(255,255,255,0.35)]'
                        : 'bg-white/[0.08] hover:bg-white/[0.15] text-white/85 hover:text-white border-white/[0.16]'
                    }`}
                  >
                    {genre === 'All' && <Gamepad2 className="w-3.5 h-3.5" />}
                    <span>{genre}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Clean subtle atmospheric background layer (soft electric-blue wash + fine architectural dot grid) */}
      <div className="relative w-full overflow-x-clip">
      <div
        id="leaderboard-results"
        className="relative z-10 w-full max-w-[1920px] mx-auto px-3 sm:px-4 md:px-5 lg:px-6 py-5 md:py-6 scroll-mt-20"
      >
        {/* Active search summary */}
        {isSearching && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8]">
              Showing{' '}
              <span className="font-bold text-[#0A0F1D] dark:text-white tabular-nums">
                {rankedGames.length}
              </span>{' '}
              {rankedGames.length === 1 ? 'game' : 'games'} matching{' '}
              <span className="font-semibold text-[#0284C7] dark:text-[#7DD3FC]">
                &ldquo;{searchQuery.trim()}&rdquo;
              </span>
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setVisibleCount(INITIAL_COUNT);
              }}
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#0284C7] dark:text-[#69C8FF] hover:underline"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear search</span>
            </button>
          </div>
        )}

        {/* Empty search state */}
        {rankedGames.length === 0 && (
          <div className="rounded-2xl border border-[#E2E8F0] dark:border-white/[0.1] bg-[#F8FAFC] dark:bg-[#0A162D]/70 px-6 py-14 text-center">
            <Gamepad2 className="w-9 h-9 mx-auto text-[#94A3B8] mb-3" />
            <h2 className="font-display text-[18px] font-bold text-[#0A0F1D] dark:text-white">
              No games found
            </h2>
            <p className="text-[13.5px] text-[#64748B] dark:text-[#94A3B8] mt-1">
              Try a different keyword or reset the genre filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedGenre('All');
                setVisibleCount(INITIAL_COUNT);
              }}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A0F1D] dark:bg-white text-white dark:text-[#0A0F1D] text-[13px] font-semibold hover:opacity-90 transition-opacity"
            >
              <span>Reset filters</span>
            </button>
          </div>
        )}

        {/* Top 3 elevated podium cards (#2 left, #1 center hero, #3 right on desktop) */}
        {podiumGames.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 mb-8 md:mb-11 md:items-end pt-1">
            {podiumGames.map((game, idx) => {
              const rank = idx + 1;
              const isCopied = copiedId === game.id;
              const isChamp = rank === 1;

              return (
                <article
                  key={game.id}
                  onClick={() => onOpenProject(game)}
                  className={`group relative cursor-pointer rounded-2xl bg-[#0B1120] border border-white/[0.1] hover:border-white/25 transition-all duration-300 hover:-translate-y-1 overflow-hidden flex flex-col ${podiumOrderClass(rank)}`}
                >
                  <div
                    className={`relative w-full overflow-hidden bg-[#04060D] ${
                      isChamp ? 'aspect-[16/10]' : 'aspect-[16/9]'
                    }`}
                  >
                    {game.imageUrl && (
                      <img
                        src={game.imageUrl}
                        alt={game.imageAlt ?? game.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060911]/95 via-[#060911]/35 to-transparent" />

                    {/* Top 3 rank badges ONLY use gold treatment */}
                    <span className="absolute top-3 left-3 flex items-center gap-1.5">
                      {isChamp ? (
                        <span className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-gradient-to-r from-[#FEF08A] via-[#F5C542] to-[#B45309] text-[#1A1202] text-[12.5px] font-black tabular-nums shadow-[0_6px_20px_-4px_rgba(245,197,66,0.7)]">
                          <Crown className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
                          <span>#1 GOLD</span>
                        </span>
                      ) : rank === 2 ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-full bg-gradient-to-r from-[#FDE68A] via-[#EAB308] to-[#A16207] text-[#1A1202] text-[12px] font-black tabular-nums shadow-[0_6px_18px_-4px_rgba(234,179,8,0.5)]">
                          <span>#2</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-full bg-gradient-to-r from-[#FCD34D] via-[#D97706] to-[#92400E] text-[#1A1202] text-[12px] font-black tabular-nums shadow-[0_6px_18px_-4px_rgba(217,119,6,0.45)]">
                          <span>#3</span>
                        </span>
                      )}
                    </span>

                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md text-[11px] font-semibold text-white/90 border border-white/15">
                      {game.genre ?? game.category}
                    </span>

                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
                      <div className="min-w-0">
                        <h2
                          className={`font-display font-extrabold tracking-[-0.025em] truncate text-white ${
                            isChamp ? 'text-[20px] sm:text-[21px]' : 'text-[17.5px]'
                          }`}
                        >
                          {game.title}
                        </h2>
                        <p className="text-[12px] text-[#CBD5E1] truncate">
                          by {game.author}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/18 text-[12px] font-bold text-white tabular-nums shrink-0">
                        <Play className="w-3 h-3 fill-white text-white" />
                        {(game.plays ?? 0).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 lg:p-3.5 flex items-center gap-2 mt-auto border-t border-white/[0.08] bg-[#070B14]">
                    <button
                      type="button"
                      onClick={(e) => void handleCopyPrompt(e, game)}
                      className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-[12px] lg:text-[12.5px] font-semibold text-[#E2E8F0] transition-colors whitespace-nowrap"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
                          <span className="text-[#34D399]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                          <span>
                            Copy<span className="md:hidden lg:inline"> Prompt</span>
                          </span>
                        </>
                      )}
                    </button>
                    {game.websiteUrl && (
                      <a
                        href={game.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#E0F2FE] text-[#050914] text-[12px] lg:text-[12.5px] font-bold transition-all whitespace-nowrap shrink-0"
                      >
                        <span>Play</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Simple dark leaderboard table — gold reserved strictly for top 3 rank badges */}
        {listGames.length > 0 && (
          <div className="relative rounded-2xl border border-white/[0.1] bg-[#0B1120] overflow-hidden divide-y divide-white/[0.07]">
            {/* Table header strip */}
            <div className="hidden sm:flex items-center gap-4 px-5 py-3 bg-[#0F172A] font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#94A3B8]">
              <span className="w-10 text-center shrink-0">Rank</span>
              <span className="w-16 shrink-0" aria-hidden="true" />
              <span className="flex-1 min-w-0">Game</span>
              <span className="w-[82px] text-right shrink-0">Plays</span>
              <span className="w-[146px] text-right shrink-0">Action</span>
            </div>
            {listGames.map((game, offset) => {
              const rank = isSearching ? offset + 1 : offset + 4;
              const plays = game.plays ?? 0;
              const widthPct =
                maxPlays > 0 ? Math.max(4, Math.round((plays / maxPlays) * 100)) : 4;
              const isCopied = copiedId === game.id;
              const isTopThree = rank <= 3;

              return (
                <div
                  key={game.id}
                  onClick={() => onOpenProject(game)}
                  className="group cursor-pointer px-3.5 sm:px-5 py-3.5 flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 hover:bg-white/[0.04] transition-colors"
                >
                  <span
                    className={`w-10 h-8 inline-flex items-center justify-center rounded-lg border font-mono text-[12.5px] font-extrabold tabular-nums shrink-0 transition-colors ${
                      rank === 1
                        ? 'bg-gradient-to-br from-[#FEF08A] via-[#F5C542] to-[#B45309] border-[#FDE68A] text-[#1A1202] shadow-[0_0_16px_-4px_rgba(245,197,66,0.65)]'
                        : isTopThree
                          ? 'bg-gradient-to-br from-[#FDE68A]/90 via-[#EAB308]/90 to-[#A16207]/90 border-[#FCD34D]/80 text-[#1A1202]'
                          : 'bg-white/[0.05] border-white/[0.12] text-[#CBD5E1] group-hover:border-white/25 group-hover:text-white'
                    }`}
                  >
                    #{rank}
                  </span>

                  <div className="w-16 h-10 rounded-lg overflow-hidden bg-[#04060D] border border-white/[0.12] shrink-0">
                    {game.imageUrl && (
                      <img
                        src={game.imageUrl}
                        alt={game.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <h3 className="text-[14px] font-bold text-white group-hover:text-[#7DD3FC] transition-colors truncate">
                        {game.title}
                      </h3>
                      <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/[0.1] text-[10.5px] font-semibold text-[#CBD5E1] shrink-0">
                        {game.genre ?? game.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[12px] text-[#94A3B8] truncate">
                        by {game.author}
                      </span>
                      <div className="hidden md:block flex-1 max-w-[240px] h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#1D6BFF] via-[#38BDF8] to-[#7DD3FC]"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 ml-auto shrink-0">
                    <span className="inline-flex items-center gap-1 text-[13px] font-bold text-white tabular-nums min-w-[74px] justify-end">
                      <Play className="w-3 h-3 fill-[#38BDF8] text-[#38BDF8]" />
                      {plays.toLocaleString()}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => void handleCopyPrompt(e, game)}
                      className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/[0.14] bg-white/[0.06] hover:bg-white/[0.12] text-[11.5px] font-semibold text-[#E2E8F0] transition-colors whitespace-nowrap"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-[#34D399]" />
                          <span className="text-[#34D399]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-[#94A3B8]" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    {game.websiteUrl && (
                      <a
                        href={game.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-[#E0F2FE] text-[#050914] text-[11.5px] font-bold transition-all whitespace-nowrap"
                      >
                        <span>Play</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom "Show more games" controls */}
        {(remainingCount > 0 || canCollapse) && (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {remainingCount > 0 && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + LOAD_STEP)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#090D16] dark:bg-white hover:bg-[#1E293B] dark:hover:bg-[#E0F2FE] text-white dark:text-[#050914] text-[13.5px] font-bold shadow-[0_10px_28px_-10px_rgba(2,10,34,0.45)] transition-all active:scale-95"
              >
                <span>
                  Show more games ({Math.min(LOAD_STEP, remainingCount)} of {remainingCount}{' '}
                  left)
                </span>
                <ChevronDown className="w-4 h-4" />
              </button>
            )}

            {canCollapse && (
              <button
                type="button"
                onClick={() => {
                  setVisibleCount(INITIAL_COUNT);
                  document
                    .getElementById('leaderboard-results')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-white/[0.07] dark:hover:bg-white/[0.14] border border-[#E2E8F0] dark:border-white/[0.15] text-[#0A0F1D] dark:text-white text-[13px] font-semibold transition-colors"
              >
                <ChevronUp className="w-4 h-4" />
                <span>Show top {INITIAL_COUNT}</span>
              </button>
            )}
          </div>
        )}

        {/* Game Suggestions Section at the bottom */}
        {suggestedGames.length > 0 && (
          <div className="mt-6 pt-6 border-t border-[#E2E8F0] dark:border-white/[0.08]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0284C7] dark:text-[#7DD3FC] mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Keep playing</span>
                </span>
                <h2 className="font-display text-[22px] sm:text-[26px] font-extrabold tracking-[-0.03em] text-[#0A0F1D] dark:text-white">
                  Suggested games to try
                </h2>
              </div>
              <p className="text-[13px] text-[#64748B] dark:text-[#94A3B8]">
                Handpicked across different genres
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {suggestedGames.map((game) => (
                <article
                  key={`sug-${game.id}`}
                  onClick={() => onOpenProject(game)}
                  className="group cursor-pointer rounded-2xl overflow-hidden bg-white dark:bg-[#0A162D]/85 border border-[#E2E8F0] dark:border-white/[0.1] shadow-[0_6px_20px_-14px_rgba(15,23,42,0.18)] hover:border-[#38BDF8]/60 hover:-translate-y-1 transition-all duration-200 flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#040D21]">
                    {game.imageUrl && (
                      <img
                        src={game.imageUrl}
                        alt={game.imageAlt ?? game.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#040D21]/80 backdrop-blur-md text-[10.5px] font-semibold text-white border border-white/15">
                      {game.genre ?? game.category}
                    </span>
                  </div>

                  <div className="p-3 flex flex-col gap-1 flex-1">
                    <h3 className="text-[13.5px] font-bold text-[#0A0F1D] dark:text-white group-hover:text-[#0284C7] dark:group-hover:text-[#7DD3FC] transition-colors truncate">
                      {game.title}
                    </h3>
                    <div className="mt-auto flex items-center justify-between gap-2 text-[11.5px] text-[#64748B] dark:text-[#94A3B8]">
                      <span className="truncate">by {game.author}</span>
                      {(game.plays ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-0.5 font-semibold text-[#0A0F1D] dark:text-white tabular-nums shrink-0">
                          <Play className="w-2.5 h-2.5 fill-[#0284C7] text-[#0284C7] dark:fill-[#69C8FF] dark:text-[#69C8FF]" />
                          {(game.plays ?? 0).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
      </div>
    </section>
  );
}

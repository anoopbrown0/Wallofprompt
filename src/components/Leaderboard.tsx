import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  ExternalLink,
  Flame,
  Gamepad2,
  Play,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { ShowcaseProject } from '../data/projects';
import { NightMountainBackdrop } from './NightMountainBackdrop';
import { getRankMeta, RankMedalBadge } from './RankMedal';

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
  const [heroShift, setHeroShift] = useState({ x: 0, y: 0 });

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
      className="relative w-full scroll-mt-16 pb-16 sm:pb-20 bg-gradient-to-b from-white via-[#F4F8FF]/70 to-white dark:from-[#060913] dark:via-[#071126] dark:to-[#060913]"
    >
      {/* Full-bleed hero banner matching the main home screen with rolling wave binary 0/1 fade into light/dark theme */}
      <div
        onMouseMove={(e) => {
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          setHeroShift({ x: nx, y: ny });
        }}
        onMouseLeave={() => setHeroShift({ x: 0, y: 0 })}
        className="relative w-full overflow-x-clip"
      >
        <div className="pointer-events-none absolute inset-0 overflow-visible">
          <NightMountainBackdrop />
        </div>

        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-5 md:px-8 lg:px-12 pt-7 sm:pt-9 pb-14 sm:pb-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            {/* Left: Heading + Search Bar */}
            <div className="max-w-[540px] w-full">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#FBBF24] mb-2">
                <Flame className="w-3.5 h-3.5" />
                <span>Live rankings</span>
              </span>
              <h1 className="flex items-center gap-3 font-display text-[2rem] sm:text-[2.65rem] font-extrabold tracking-[-0.035em] text-white leading-[1.08]">
                <span className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#FDE68A] via-[#F59E0B] to-[#B45309] shadow-[0_8px_24px_-6px_rgba(245,158,11,0.65)] shrink-0">
                  <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-[#1A1202]" />
                </span>
                <span>Leaderboard</span>
              </h1>
              <p className="text-[14.5px] sm:text-[15.5px] text-white/85 font-medium mt-2.5">
                Top community-built games ranked by total plays.
              </p>

              {/* Pill search bar matching main hero */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  document
                    .getElementById('leaderboard-results')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-5 relative flex items-center w-full max-w-[510px] h-[50px] sm:h-[52px] rounded-full bg-white shadow-[0_12px_34px_-10px_rgba(2,11,36,0.6)] pl-4.5 pr-1.5"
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
                  className="w-10 h-10 rounded-full bg-[#0A1020] hover:bg-[#17233D] text-white flex items-center justify-center shrink-0 transition-colors"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Right: Enlarged floating parallax live stats cards */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 lg:min-w-[490px]">
              <div
                style={{
                  transform: `translate3d(${heroShift.x * 7}px, ${heroShift.y * 5}px, 0)`,
                  transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div className="animate-stat-float h-full rounded-2xl bg-gradient-to-br from-[#141926]/90 to-[#090D18]/90 border border-[#D4AF37]/35 px-3 sm:px-5 py-3.5 sm:py-5 backdrop-blur-md shadow-[0_18px_40px_-18px_rgba(0,0,0,0.85),0_0_24px_-12px_rgba(245,197,66,0.28)]">
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.11em] text-[#FDE68A]/85 truncate">
                    Total Plays
                  </p>
                  <p
                    title={totalPlays.toLocaleString()}
                    className="font-display text-[1.5rem] sm:text-[2.3rem] lg:text-[2.7rem] font-black leading-none tracking-[-0.035em] bg-gradient-to-b from-[#FFFBEB] via-[#FDE68A] to-[#F59E0B] bg-clip-text text-transparent tabular-nums whitespace-nowrap mt-1.5"
                  >
                    {totalPlays >= 1_000_000
                      ? `${(totalPlays / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
                      : totalPlays >= 100_000
                        ? `${(totalPlays / 1_000).toFixed(1).replace(/\.0$/, '')}K`
                        : totalPlays.toLocaleString()}
                  </p>
                </div>
              </div>

              <div
                style={{
                  transform: `translate3d(${heroShift.x * -5}px, ${heroShift.y * 7}px, 0)`,
                  transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div className="animate-stat-float-delayed h-full rounded-2xl bg-gradient-to-br from-[#141926]/90 to-[#090D18]/90 border border-white/[0.18] px-3 sm:px-5 py-3.5 sm:py-5 backdrop-blur-md shadow-[0_18px_40px_-18px_rgba(0,0,0,0.85)]">
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.11em] text-[#CBD5E1] truncate">
                    Total Games
                  </p>
                  <p className="font-display text-[1.6rem] sm:text-[2.45rem] lg:text-[2.85rem] font-black leading-none tracking-[-0.035em] text-white tabular-nums mt-1.5">
                    {rankedGames.length.toLocaleString()}
                  </p>
                </div>
              </div>

              <div
                style={{
                  transform: `translate3d(${heroShift.x * 6}px, ${heroShift.y * -6}px, 0)`,
                  transition: 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div className="animate-stat-float-slow h-full rounded-2xl bg-gradient-to-br from-[#2B2007]/85 to-[#090D18]/92 border border-[#F59E0B]/45 px-3 sm:px-5 py-3.5 sm:py-5 backdrop-blur-md shadow-[0_18px_40px_-18px_rgba(245,158,11,0.35)]">
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.11em] text-[#FCD34D] truncate">
                    Rank Pool
                  </p>
                  <p className="font-display text-[1.6rem] sm:text-[2.45rem] lg:text-[2.85rem] font-black leading-none tracking-[-0.035em] text-[#FBBF24] tabular-nums mt-1.5">
                    {totalWithPlays.toLocaleString()}
                  </p>
                </div>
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
                        ? 'bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D97706] text-[#110C02] border-transparent shadow-[0_6px_18px_-6px_rgba(245,158,11,0.65)]'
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
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          {/* Soft ambient electric-blue washes */}
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-[960px] h-[360px] rounded-full bg-[#38BDF8]/[0.09] dark:bg-[#1D6BFF]/[0.16] blur-[110px]" />
          <div className="absolute top-[38%] -left-32 w-[460px] h-[420px] rounded-full bg-[#0EA5E9]/[0.06] dark:bg-[#0B45D6]/[0.12] blur-[110px]" />
          <div className="absolute bottom-[12%] -right-24 w-[460px] h-[380px] rounded-full bg-[#1D6BFF]/[0.05] dark:bg-[#0EA5E9]/[0.10] blur-[110px]" />

          {/* Clean faint architectural dot grid masked softly at edges */}
          <div
            className="absolute inset-0 opacity-65 dark:opacity-45"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(14, 165, 233, 0.22) 1px, transparent 1px)',
              backgroundSize: '26px 26px',
              maskImage:
                'linear-gradient(to bottom, transparent 0%, #000 8%, #000 88%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, #000 8%, #000 88%, transparent 100%)',
            }}
          />
        </div>

      {/* Main leaderboard content sitting cleanly above the subtle atmospheric layer */}
      <div
        id="leaderboard-results"
        className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-5 md:px-8 lg:px-12 pt-10 sm:pt-12 md:pt-14 scroll-mt-20"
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
              const rankMeta = getRankMeta(rank);
              const ringStyle =
                rankMeta?.podiumRingClass ?? 'border-[#E2E8F0] dark:border-white/[0.14]';
              const isCopied = copiedId === game.id;
              const isChamp = rank === 1;

              return (
                <article
                  key={game.id}
                  onClick={() => onOpenProject(game)}
                  className={`group relative cursor-pointer rounded-2xl bg-gradient-to-b from-[#111524] via-[#0B0E18] to-[#06080F] border shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)] transition-all duration-300 hover:-translate-y-1.5 overflow-hidden flex flex-col ${
                    isChamp
                      ? 'border-[#F5C542]/70 shadow-[0_22px_56px_-18px_rgba(245,197,66,0.34)]'
                      : rank === 2
                        ? 'border-[#CBD5E1]/45'
                        : 'border-[#CD7F32]/50'
                  } ${podiumOrderClass(rank)}`}
                >
                  {isChamp && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#FDE68A] to-transparent z-20"
                    />
                  )}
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
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06080F]/95 via-[#06080F]/35 to-transparent" />

                    <span className="absolute top-3 left-3 flex items-center gap-1.5">
                      {isChamp ? (
                        <span className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-gradient-to-r from-[#FEF08A] via-[#F5C542] to-[#B45309] text-[#1A1202] text-[12.5px] font-black tabular-nums shadow-[0_6px_20px_-4px_rgba(245,197,66,0.75)]">
                          <Crown className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
                          <span>#1 GOLD</span>
                        </span>
                      ) : rank === 2 ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-full bg-gradient-to-r from-[#F8FAFC] via-[#CBD5E1] to-[#64748B] text-[#0F172A] text-[12px] font-black tabular-nums shadow-[0_6px_18px_-4px_rgba(203,213,225,0.55)]">
                          <span>#2 SILVER</span>
                        </span>
                      ) : (
                        <RankMedalBadge rank={rank} size="pill" />
                      )}
                    </span>

                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md text-[11px] font-semibold text-[#FDE68A] border border-[#D4AF37]/30">
                      {game.genre ?? game.category}
                    </span>

                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
                      <div className="min-w-0">
                        <h2
                          className={`font-display font-extrabold tracking-[-0.025em] truncate ${
                            isChamp ? 'text-[20px] sm:text-[21px] text-[#FFFBEB]' : 'text-[17.5px]'
                          }`}
                        >
                          {game.title}
                        </h2>
                        <p className="text-[12px] text-[#CBD5E1] truncate">
                          by {game.author}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D4AF37]/20 backdrop-blur-md border border-[#F5C542]/45 text-[12px] font-bold text-[#FDE68A] tabular-nums shrink-0">
                        <Play className="w-3 h-3 fill-current" />
                        {(game.plays ?? 0).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 lg:p-3.5 flex items-center gap-2 mt-auto border-t border-[#D4AF37]/18 bg-[#080B14]">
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
                          <Copy className="w-3.5 h-3.5 text-[#FCD34D] shrink-0" />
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
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D97706] hover:brightness-110 text-[#110C02] text-[12px] lg:text-[12.5px] font-extrabold transition-all whitespace-nowrap shrink-0 shadow-[0_6px_18px_-6px_rgba(245,158,11,0.55)]"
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

        {/* Premium dark-and-gold gaming leaderboard table (Rank, Game, Plays, Action) */}
        {listGames.length > 0 && (
          <div className="relative rounded-2xl border border-[#D4AF37]/32 bg-gradient-to-b from-[#0C101C] via-[#080B14] to-[#05070D] backdrop-blur-md shadow-[0_26px_64px_-22px_rgba(0,0,0,0.88),0_0_50px_-24px_rgba(212,175,55,0.22)] overflow-hidden divide-y divide-[#D4AF37]/[0.12]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#F5C542] to-transparent z-10"
            />
            {/* Table header strip */}
            <div className="hidden sm:flex items-center gap-4 px-5 py-3 bg-[#101423]/90 font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#FDE68A]/85">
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
              const isTopTen = rank <= 10;

              return (
                <div
                  key={game.id}
                  onClick={() => onOpenProject(game)}
                  className="group cursor-pointer px-3.5 sm:px-5 py-3.5 flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 hover:bg-[#D4AF37]/[0.07] transition-colors"
                >
                  <span
                    className={`w-10 h-8 inline-flex items-center justify-center rounded-lg border font-mono text-[12.5px] font-extrabold tabular-nums shrink-0 transition-colors ${
                      rank === 1
                        ? 'bg-gradient-to-br from-[#FEF08A] via-[#F5C542] to-[#B45309] border-[#FDE68A] text-[#1A1202] shadow-[0_0_16px_-4px_rgba(245,197,66,0.7)]'
                        : isTopTen
                          ? 'bg-[#D4AF37]/15 border-[#D4AF37]/45 text-[#FDE68A] group-hover:border-[#F5C542]'
                          : 'bg-white/[0.05] border-white/[0.12] text-[#CBD5E1] group-hover:border-[#D4AF37]/40 group-hover:text-[#FDE68A]'
                    }`}
                  >
                    #{rank}
                  </span>

                  <div className="w-16 h-10 rounded-lg overflow-hidden bg-[#04060D] border border-[#D4AF37]/25 shrink-0">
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
                      <h3 className="text-[14px] font-bold text-white group-hover:text-[#FDE68A] transition-colors truncate">
                        {game.title}
                      </h3>
                      <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-[#D4AF37]/12 border border-[#D4AF37]/25 text-[10.5px] font-semibold text-[#FDE68A]/90 shrink-0">
                        {game.genre ?? game.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[12px] text-[#94A3B8] truncate">
                        by {game.author}
                      </span>
                      <div className="hidden md:block flex-1 max-w-[240px] h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#B45309] via-[#F5C542] to-[#FEF08A]"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 ml-auto shrink-0">
                    <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#FEF3C7] tabular-nums min-w-[74px] justify-end">
                      <Play className="w-3 h-3 fill-[#FBBF24] text-[#FBBF24]" />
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
                          <Copy className="w-3 h-3 text-[#FCD34D]" />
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
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D97706] hover:brightness-110 text-[#110C02] text-[11.5px] font-extrabold transition-all whitespace-nowrap shadow-[0_4px_14px_-6px_rgba(245,158,11,0.55)]"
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
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#D97706] hover:brightness-110 text-[#110C02] text-[13.5px] font-extrabold shadow-[0_10px_28px_-10px_rgba(245,158,11,0.55)] transition-all active:scale-95"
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
          <div className="mt-14 pt-10 border-t border-[#E2E8F0] dark:border-white/[0.08]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0284C7] dark:text-[#69C8FF] mb-1">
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

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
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

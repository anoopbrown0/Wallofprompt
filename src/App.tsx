import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Bookmark,
  ExternalLink,
  Gamepad2,
  LayoutDashboard,
  Layers,
  LogIn,
  LogOut,
  Moon,
  Search,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_PROJECTS,
  type ProjectCategory,
  type ShowcaseProject,
} from './data/projects';
import {
  createSubmission,
  deleteUserBookmark,
  fetchPublicSubmissions,
  fetchUserBookmarks,
  mapSubmissionToProject,
  removeSubmission,
  saveUserBookmark,
  updateSubmissionCoverImage,
} from './lib/submissions';
import { useAuth } from './context/AuthContext';
import { GamingBackdrop } from './components/GamingBackdrop';
import { ProjectCard } from './components/ProjectCard';
import { ProjectModal } from './components/ProjectModal';
import {
  SubmitPromptModal,
  type SubmitProjectPayload,
} from './components/SubmitPromptModal';

type FilterMode =
  | 'All'
  | ProjectCategory
  | 'Interactive'
  | 'Community'
  | 'Saved';
type SortMode = 'curated' | 'shortest' | 'title';
type IndexSortKey = 'index' | 'title' | 'category' | 'promptWords';
type ThemeMode = 'dark' | 'light';

const STORAGE_SAVED_KEY = 'monoprompt_saved_ids';
const STORAGE_THEME_KEY = 'monoprompt_theme_v3';

export default function App() {
  const { user, authReady, authError, signInWithGoogle, signOutUser, clearAuthError } = useAuth();

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage errors
    }
    return 'dark';
  });

  const [communityProjects, setCommunityProjects] = useState<ShowcaseProject[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [filter, setFilter] = useState<FilterMode>('All');
  const [sortMode, setSortMode] = useState<SortMode>('curated');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [submitOpen, setSubmitOpen] = useState(false);

  const [indexSort, setIndexSort] = useState<{ key: IndexSortKey; dir: 'asc' | 'desc' }>({
    key: 'index',
    dir: 'asc',
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore storage errors
    }
  }, [savedIds]);

  useEffect(() => {
    let active = true;
    const loadSubmissions = async () => {
      try {
        const docs = await fetchPublicSubmissions();
        if (!active) return;
        const mapped = docs.map((entry, idx) =>
          mapSubmissionToProject(entry.id, entry.data, INITIAL_PROJECTS.length + idx + 1)
        );
        setCommunityProjects(mapped);
      } catch (err) {
        console.error('Failed to load community submissions:', err);
      }
    };
    void loadSubmissions();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    const loadBookmarks = async () => {
      try {
        const remoteIds = await fetchUserBookmarks(user.uid);
        if (!active) return;
        setSavedIds(remoteIds);
      } catch (err) {
        console.error('Failed to load user bookmarks:', err);
      }
    };
    void loadBookmarks();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const allProjects = useMemo(
    () =>
      [...communityProjects, ...INITIAL_PROJECTS].map((project, idx) => ({
        ...project,
        index: String(idx + 1).padStart(2, '0'),
      })),
    [communityProjects]
  );

  const filterCounts = useMemo(
    () => ({
      All: allProjects.length,
      Game: allProjects.filter((p) => p.category === 'Game').length,
      App: allProjects.filter((p) => p.category === 'App').length,
      Dashboard: allProjects.filter((p) => p.category === 'Dashboard').length,
      Interactive: allProjects.filter((p) => Boolean(p.demoKey)).length,
      Community: allProjects.filter((p) => Boolean(p.isUserSubmitted)).length,
      Saved: savedIds.length,
    }),
    [allProjects, savedIds.length]
  );

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allProjects.filter((project) => {
      if (filter === 'Saved' && !savedIds.includes(project.id)) return false;
      if (filter === 'Interactive' && !project.demoKey) return false;
      if (filter === 'Community' && !project.isUserSubmitted) return false;
      if (
        filter !== 'All' &&
        filter !== 'Saved' &&
        filter !== 'Interactive' &&
        filter !== 'Community' &&
        project.category !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.summary.toLowerCase().includes(q) ||
        project.prompt.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.author.toLowerCase().includes(q) ||
        (project.websiteUrl?.toLowerCase().includes(q) ?? false)
      );
    });

    if (sortMode === 'shortest') {
      return [...list].sort((a, b) => a.promptWords - b.promptWords);
    }
    if (sortMode === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [allProjects, filter, savedIds, searchQuery, sortMode]);

  const indexedProjects = useMemo(() => {
    return [...allProjects].sort((a, b) => {
      const cmp =
        indexSort.key === 'promptWords'
          ? a.promptWords - b.promptWords
          : a[indexSort.key].localeCompare(b[indexSort.key]);
      return indexSort.dir === 'asc' ? cmp : -cmp;
    });
  }, [allProjects, indexSort]);

  const activeProject = useMemo(
    () => allProjects.find((p) => p.id === activeProjectId) ?? null,
    [allProjects, activeProjectId]
  );

  const toggleSave = (id: string) => {
    const isCurrentlySaved = savedIds.includes(id);
    setSavedIds((prev) =>
      isCurrentlySaved ? prev.filter((item) => item !== id) : [...prev, id]
    );

    if (user) {
      if (isCurrentlySaved) {
        void deleteUserBookmark(user.uid, id).catch((err) => {
          console.error('Could not remove bookmark:', err);
        });
      } else {
        void saveUserBookmark(user.uid, id).catch((err) => {
          console.error('Could not save bookmark:', err);
        });
      }
    }
  };

  const handleCreateSubmission = async (payload: SubmitProjectPayload) => {
    if (!user) throw new Error('Authentication required');
    const id = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await createSubmission({
      id,
      ownerId: user.uid,
      title: payload.title,
      category: payload.category,
      summary: payload.summary,
      prompt: payload.prompt,
      promptWords: payload.promptWords,
      websiteUrl: payload.websiteUrl,
      authorName: payload.authorName,
      coverImageData: payload.coverImageData,
    });

    const newProject = mapSubmissionToProject(
      id,
      {
        ownerId: user.uid,
        title: payload.title,
        category: payload.category,
        summary: payload.summary,
        prompt: payload.prompt,
        promptWords: payload.promptWords,
        websiteUrl: payload.websiteUrl,
        authorName: payload.authorName,
        coverImageData: payload.coverImageData,
        isPublic: true,
      },
      allProjects.length + 1
    );
    setCommunityProjects((prev) => [newProject, ...prev]);
  };

  const handleUpdateProjectImage = async (id: string, dataUrl: string | null) => {
    await updateSubmissionCoverImage(id, dataUrl);
    setCommunityProjects((prev) =>
      prev.map((project) =>
        project.id === id
          ? {
              ...project,
              imageUrl: dataUrl ?? undefined,
              imageAlt: dataUrl ? `${project.title} preview image` : undefined,
            }
          : project
      )
    );
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await removeSubmission(id);
      setCommunityProjects((prev) => prev.filter((p) => p.id !== id));
      setSavedIds((prev) => prev.filter((item) => item !== id));
      setActiveProjectId(null);
    } catch (err) {
      console.error('Could not delete submission:', err);
    }
  };

  const cycleProject = (delta: number) => {
    if (!activeProjectId) return;
    const pool = filteredProjects.length > 0 ? filteredProjects : allProjects;
    const idx = pool.findIndex((p) => p.id === activeProjectId);
    const nextIdx = (idx + delta + pool.length) % pool.length;
    setActiveProjectId(pool[nextIdx].id);
  };

  const toggleIndexSort = (key: IndexSortKey) => {
    setIndexSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' }
    );
  };

  const userFirstName = user?.displayName?.split(' ')[0] || 'Account';

  const filterItems: Array<{
    id: FilterMode;
    label: string;
    count: number;
    icon: typeof Layers;
  }> = [
    { id: 'All', label: 'All Builds', count: filterCounts.All, icon: Layers },
    { id: 'Game', label: 'Games', count: filterCounts.Game, icon: Gamepad2 },
    { id: 'App', label: 'Apps', count: filterCounts.App, icon: Sparkles },
    { id: 'Dashboard', label: 'Dashboards', count: filterCounts.Dashboard, icon: LayoutDashboard },
    { id: 'Interactive', label: 'Playable', count: filterCounts.Interactive, icon: Gamepad2 },
    { id: 'Community', label: 'Community', count: filterCounts.Community, icon: Users },
    { id: 'Saved', label: 'Saved', count: filterCounts.Saved, icon: Bookmark },
  ];

  const showSplitHome =
    filter === 'All' && sortMode === 'curated' && !searchQuery.trim() && filteredProjects.length > 8;
  const latestUploads = showSplitHome ? filteredProjects.slice(0, 8) : filteredProjects;
  const moreBuilds = showSplitHome ? filteredProjects.slice(8) : [];

  return (
    <div className="relative min-h-screen bg-[#F4F5FA] dark:bg-[#0B0C14] text-[#0F111A] dark:text-[#F8FAFC] flex flex-col transition-colors duration-200">
      <GamingBackdrop />

      {/* Sleek CrazyGames-inspired Top Navigation Bar */}
      <header className="sticky top-0 z-40 h-16 bg-white/82 dark:bg-[#0B0C14]/78 backdrop-blur-xl border-b border-[#E2E5F1] dark:border-white/[0.08] transition-colors duration-200">
        <div className="max-w-[1480px] mx-auto h-full px-5 md:px-8 flex items-center justify-between gap-6">
          <a
            href="#top"
            onClick={() => {
              setFilter('All');
              setSearchQuery('');
            }}
            className="inline-flex items-center gap-2.5 font-display text-[19px] font-extrabold tracking-[-0.03em] text-[#0F111A] dark:text-white whitespace-nowrap shrink-0"
          >
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6842FF] to-[#38BDF8] flex items-center justify-center shadow-[0_6px_18px_-4px_rgba(104,66,255,0.65)]"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
                <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z" />
              </svg>
            </span>
            <span>Wall of Prompt</span>
          </a>

          {/* Primary nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-[14px] font-medium text-[#475569] dark:text-[#94A3B8]"
          >
            <a
              href="#wall"
              className="hover:text-[#6842FF] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Discover
            </a>
            <a
              href="#index"
              className="hover:text-[#6842FF] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Prompt Index
            </a>
            <button
              type="button"
              onClick={() => setFilter('Interactive')}
              className="hover:text-[#6842FF] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Playable
            </button>
            <button
              type="button"
              onClick={() => setFilter('Saved')}
              className="hover:text-[#6842FF] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              Saved ({savedIds.length})
            </button>
          </nav>

          {/* Compact Header Search + Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative hidden sm:block w-48 xl:w-64">
              <Search className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search games & prompts"
                aria-label="Search builds or prompts"
                className="w-full pl-9 pr-8 py-1.5 text-[13px] rounded-xl bg-[#ECEFF8] dark:bg-white/[0.06] border border-transparent focus:border-[#6842FF] dark:focus:border-[#8B6CFF] focus:bg-white dark:focus:bg-[#151722] text-[#0F111A] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F111A] dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {authReady &&
              (user ? (
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  title={`Signed in as ${user.email ?? user.displayName ?? 'user'} — click to sign out`}
                  className="inline-flex items-center gap-2 px-3 py-2 text-[13px] font-medium rounded-xl border border-[#E2E5F1] dark:border-white/[0.12] bg-white/70 dark:bg-white/[0.05] text-[#0F111A] dark:text-white hover:border-[#6842FF]/50 transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="max-w-[92px] truncate">{userFirstName}</span>
                  <LogOut className="w-3.5 h-3.5 opacity-75" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium rounded-xl border border-[#E2E5F1] dark:border-white/[0.12] bg-white/70 dark:bg-white/[0.05] text-[#0F111A] dark:text-white hover:border-[#6842FF]/50 transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Log in</span>
                </button>
              ))}

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E2E5F1] dark:border-white/[0.12] bg-white/70 dark:bg-white/[0.05] text-[#475569] dark:text-[#CBD5E1] hover:text-[#6842FF] dark:hover:text-[#A78BFA] hover:border-[#6842FF]/50 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6842FF]"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSubmitOpen(true)}
              className="px-4 py-2 text-[13px] font-semibold rounded-xl bg-[#6842FF] hover:bg-[#7C5CFF] text-white shadow-[0_6px_20px_-4px_rgba(104,66,255,0.65)] transition-all whitespace-nowrap shrink-0"
            >
              Submit Build
            </button>
          </div>
        </div>
      </header>

      {authError && (
        <div className="relative z-20 max-w-[1480px] w-full mx-auto px-5 md:px-8 pt-4">
          <div
            role="alert"
            className="flex items-center justify-between gap-4 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 text-[13px] text-rose-700 dark:text-rose-200"
          >
            <span>{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              aria-label="Dismiss auth error"
              className="p-1 hover:opacity-75"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="top" className="relative z-10 flex-1">
        <section
          id="wall"
          className="max-w-[1480px] mx-auto px-5 md:px-8 pt-6 md:pt-7 pb-20 scroll-mt-16"
        >
          {/* Category Filter Strip Immediately at Top */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-7 border-b border-[#E2E5F1] dark:border-white/[0.08]">
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-2"
            >
              {filterItems.map((item) => {
                const Icon = item.icon;
                const active = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(item.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 tabular-nums border ${
                      active
                        ? 'bg-[#6842FF] text-white border-transparent shadow-[0_6px_18px_-4px_rgba(104,66,255,0.65)]'
                        : 'bg-white/85 dark:bg-[#151722]/85 text-[#475569] dark:text-[#CBD5E1] border-[#E2E5F1] dark:border-white/[0.08] hover:border-[#6842FF]/55 dark:hover:border-[#8B6CFF]/60 hover:text-[#0F111A] dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                    <span
                      className={`text-[11.5px] ${
                        active ? 'text-white/80' : 'text-[#64748B] dark:text-[#64748B]'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="relative flex-1 sm:hidden">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search builds"
                  aria-label="Search builds or prompts"
                  className="w-full pl-8.5 pr-8 py-2 text-[13px] rounded-xl bg-white dark:bg-[#151722] border border-[#E2E5F1] dark:border-white/[0.09] text-[#0F111A] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#6842FF]"
                />
              </div>

              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sort builds"
                className="px-3.5 py-2 text-[13px] font-medium rounded-xl bg-white/90 dark:bg-[#151722]/90 border border-[#E2E5F1] dark:border-white/[0.09] text-[#0F111A] dark:text-white focus:outline-none focus:border-[#6842FF] shrink-0"
              >
                <option value="curated">Featured order</option>
                <option value="shortest">Shortest prompt</option>
                <option value="title">Title A–Z</option>
              </select>

              {(filter !== 'All' || searchQuery.trim()) && (
                <button
                  type="button"
                  onClick={() => {
                    setFilter('All');
                    setSearchQuery('');
                  }}
                  className="text-[13px] font-medium text-[#6842FF] dark:text-[#A78BFA] hover:underline whitespace-nowrap shrink-0 px-2"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Main Game / App / Dashboard Discovery Grids */}
          {filteredProjects.length > 0 ? (
            <div className="space-y-12">
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <h1 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[#0F111A] dark:text-white">
                    {showSplitHome
                      ? 'Latest game uploads'
                      : filter === 'All'
                        ? 'All builds'
                        : `${filterItems.find((i) => i.id === filter)?.label ?? filter}`}
                  </h1>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-[13px] text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                      Showing {latestUploads.length}{' '}
                      {latestUploads.length === 1 ? 'build' : 'builds'}
                    </span>
                    {showSplitHome && (
                      <button
                        type="button"
                        onClick={() => setFilter('Game')}
                        className="text-[13px] font-semibold text-[#6842FF] dark:text-[#A78BFA] hover:underline whitespace-nowrap"
                      >
                        View all games
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {latestUploads.map((project) => {
                    const isOwner = Boolean(
                      project.isUserSubmitted && user && project.ownerId === user.uid
                    );
                    return (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        isSaved={savedIds.includes(project.id)}
                        canEditImage={isOwner}
                        onToggleSave={toggleSave}
                        onOpen={(p) => setActiveProjectId(p.id)}
                        onUpdateImage={isOwner ? handleUpdateProjectImage : undefined}
                      />
                    );
                  })}
                </div>
              </div>

              {moreBuilds.length > 0 && (
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[#0F111A] dark:text-white">
                      More builds
                    </h2>
                    <span className="text-[13px] text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                      {moreBuilds.length} {moreBuilds.length === 1 ? 'build' : 'builds'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {moreBuilds.map((project) => {
                      const isOwner = Boolean(
                        project.isUserSubmitted && user && project.ownerId === user.uid
                      );
                      return (
                        <ProjectCard
                          key={project.id}
                          project={project}
                          isSaved={savedIds.includes(project.id)}
                          canEditImage={isOwner}
                          onToggleSave={toggleSave}
                          onOpen={(p) => setActiveProjectId(p.id)}
                          onUpdateImage={isOwner ? handleUpdateProjectImage : undefined}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E2E5F1] dark:border-white/[0.09] bg-white/90 dark:bg-[#151722]/90 backdrop-blur-sm px-6 py-16 text-center space-y-3">
              <h2 className="font-display text-xl font-bold text-[#0F111A] dark:text-white">
                {filter === 'Saved'
                  ? 'No saved builds yet'
                  : filter === 'Community'
                    ? 'No community submissions yet'
                    : 'No builds match your current filters'}
              </h2>
              <p className="text-[14px] text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto">
                {filter === 'Saved'
                  ? 'Click the bookmark icon on any card to collect favorite prompts here.'
                  : filter === 'Community'
                    ? 'Submit your own website, game, or app link with its prompt to populate this view.'
                    : 'Try broadening your search term or clearing the active filter.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('All');
                  setSearchQuery('');
                }}
                className="mt-1 px-4 py-2 text-[13px] font-semibold rounded-xl bg-[#6842FF] text-white hover:bg-[#7C5CFF] transition-colors"
              >
                Show all builds
              </button>
            </div>
          )}
        </section>

        {/* Prompt Index Directory */}
        <section
          id="index"
          className="max-w-[1480px] mx-auto px-5 md:px-8 py-14 border-t border-[#E2E5F1] dark:border-white/[0.08] scroll-mt-16"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#0F111A] dark:text-white">
                Prompt index
              </h2>
              <p className="text-[14px] text-[#475569] dark:text-[#94A3B8] mt-1">
                Directory of every build and its prompt word count. Select any row to launch or inspect.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E5F1] dark:border-white/[0.08] bg-white/85 dark:bg-[#151722]/80 backdrop-blur-sm overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-[#E2E5F1] dark:border-white/[0.08] text-[12.5px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                  <th className="py-3.5 pl-5 pr-4 w-16">
                    <button
                      type="button"
                      onClick={() => toggleIndexSort('index')}
                      className="inline-flex items-center gap-1 hover:text-[#0F111A] dark:hover:text-white transition-colors whitespace-nowrap"
                    >
                      No.
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => toggleIndexSort('title')}
                      className="inline-flex items-center gap-1 hover:text-[#0F111A] dark:hover:text-white transition-colors whitespace-nowrap"
                    >
                      Project
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => toggleIndexSort('category')}
                      className="inline-flex items-center gap-1 hover:text-[#0F111A] dark:hover:text-white transition-colors whitespace-nowrap"
                    >
                      Category
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4">Creator</th>
                  <th className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleIndexSort('promptWords')}
                      className="inline-flex items-center gap-1 hover:text-[#0F111A] dark:hover:text-white transition-colors whitespace-nowrap ml-auto"
                    >
                      Words
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 pl-4 pr-5 text-right">Released</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFF8] dark:divide-white/[0.06] text-[14px]">
                {indexedProjects.map((project) => (
                  <tr
                    key={project.id}
                    onClick={() => setActiveProjectId(project.id)}
                    className="group cursor-pointer hover:bg-[#6842FF]/[0.06] dark:hover:bg-[#6842FF]/[0.12] transition-colors"
                  >
                    <td className="py-3.5 pl-5 pr-4 font-mono text-[12.5px] text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                      {project.index}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#0F111A] dark:text-white">
                      <span className="inline-flex items-center gap-2.5">
                        {project.title}
                        {project.demoKey && (
                          <span className="text-[12.5px] font-medium text-[#6842FF] dark:text-[#38BDF8]">
                            Playable
                          </span>
                        )}
                        {project.websiteUrl && (
                          <a
                            href={project.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Open ${project.title} website`}
                            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#6842FF] dark:text-[#A78BFA] hover:underline"
                          >
                            Link
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#475569] dark:text-[#94A3B8]">
                      {project.category}
                    </td>
                    <td className="py-3.5 px-4 text-[#475569] dark:text-[#94A3B8]">
                      {project.author}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[13px] text-[#0F111A] dark:text-white tabular-nums">
                      {project.promptWords}
                    </td>
                    <td className="py-3.5 pl-4 pr-5 text-right text-[13px] text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap">
                      {project.released}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-[#E2E5F1] dark:border-white/[0.08] py-8 bg-white/50 dark:bg-[#0B0C14]/60 backdrop-blur-sm">
        <div className="max-w-[1480px] mx-auto px-5 md:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
          <div className="flex flex-wrap items-center gap-5">
            <span className="font-display text-[15px] font-extrabold tracking-[-0.02em] text-[#0F111A] dark:text-white">
              Wall of Prompt
            </span>
            <span>© 2026 Wall of Prompt</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setFilter('Game')}
              className="hover:text-[#6842FF] dark:hover:text-[#A78BFA] transition-colors"
            >
              Games
            </button>
            <button
              type="button"
              onClick={() => setFilter('App')}
              className="hover:text-[#6842FF] dark:hover:text-[#A78BFA] transition-colors"
            >
              Apps
            </button>
            <button
              type="button"
              onClick={() => setFilter('Dashboard')}
              className="hover:text-[#6842FF] dark:hover:text-[#A78BFA] transition-colors"
            >
              Dashboards
            </button>
            <button
              type="button"
              onClick={() => setSubmitOpen(true)}
              className="hover:text-[#6842FF] dark:hover:text-[#A78BFA] transition-colors"
            >
              Submit Build
            </button>
          </div>
        </div>
      </footer>

      <ProjectModal
        project={activeProject}
        isSaved={activeProject ? savedIds.includes(activeProject.id) : false}
        canDelete={Boolean(
          activeProject?.isUserSubmitted &&
            user &&
            activeProject.ownerId === user.uid
        )}
        onClose={() => setActiveProjectId(null)}
        onPrev={() => cycleProject(-1)}
        onNext={() => cycleProject(1)}
        onToggleSave={toggleSave}
        onDelete={(id) => void handleDeleteProject(id)}
        onUpdateImage={handleUpdateProjectImage}
      />

      <SubmitPromptModal
        isOpen={submitOpen}
        onClose={() => setSubmitOpen(false)}
        onSubmit={handleCreateSubmission}
      />
    </div>
  );
}

import importedGamesRaw from './importedGames.json';
import promptshippedGamesRaw from './promptshippedGames.json';
import vibegamerMultiplayerRaw from './vibegamerMultiplayer.json';
import vibemodeAppsRaw from './vibemodeApps.json';
import { auditProjectPrompt, type PromptSource } from './promptAudit';
import type { ProjectMediaItem } from '../lib/media';

export type ProjectCategory = 'Game' | 'App' | 'Dashboard';

export type DemoKey = 'orbital' | 'tactile' | 'sound' | 'grid';

export type ProceduralVariant = 'vector-chess' | 'solar-arc' | 'radar-field' | 'monolith-grid';

export interface ShowcaseProject {
  id: string;
  index: string;
  title: string;
  category: ProjectCategory;
  genre?: string;
  model?: string;
  plays?: number;
  likes?: number;
  isNew?: boolean;
  summary: string;
  description: string;
  prompt: string;
  promptWords: number;
  originalPrompt?: string;
  aiPrompt?: string;
  promptSource?: PromptSource;
  year: number;
  released: string;
  author: string;
  highlights: string[];
  websiteUrl?: string;
  ownerId?: string;
  imageUrl?: string;
  imageAlt?: string;
  media?: ProjectMediaItem[];
  proceduralVariant?: ProceduralVariant;
  demoKey?: DemoKey;
  featured?: boolean;
  span?: 'wide' | 'normal';
  isUserSubmitted?: boolean;
  source?: 'onepromptgame' | 'promptshipped' | 'vibegamer' | 'vibemode' | 'curated';
  styles?: string[];
  tags?: string[];
  multiplayer?: boolean;
  highGraphics?: boolean;
}

interface RawVibeModeApp {
  slug: string;
  title: string;
  category: 'App' | 'Dashboard';
  segment: string;
  author: string;
  model: string;
  views: number;
  saves: number;
  plays: number;
  featured: boolean;
  added: string;
  imageUrl: string;
  websiteUrl: string;
  description: string;
  prompt: string;
  styles?: string[];
  industry?: string;
}

interface RawVibeGamerGame {
  slug: string;
  title: string;
  author: string;
  genre: string;
  model: string;
  plays: number;
  views?: number;
  likes?: number;
  multiplayer: boolean;
  highGraphics: boolean;
  priorityScore?: number;
  added: string;
  featured: boolean;
  imageUrl: string;
  websiteUrl: string;
  description: string;
  prompt: string;
  tags?: string[];
}

interface RawImportedGame {
  slug: string;
  title: string;
  author: string;
  genre: string;
  model: string;
  plays: number;
  added: string;
  hasBadge: boolean;
  imageUrl: string;
  websiteUrl: string;
  description: string;
  prompt: string;
}

interface RawPromptShippedGame {
  slug: string;
  title: string;
  author: string;
  genre: string;
  model: string;
  plays: number;
  added: string;
  featured: boolean;
  imageUrl: string;
  websiteUrl: string;
  description: string;
  prompt: string;
}

export const HERO_FEATURE_IMAGE = {
  url: '/src/assets/images/hero_showcase_monolith_1798348828481.jpg',
  alt: 'Frameless smoked-glass architectural display monolith floating over a matte obsidian stone plinth showing hairline orbital geometry',
};

export function countPromptWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

function formatAddedDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return 'December 2026';
  return parsed.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function cleanModelLabel(model: string): string | undefined {
  const trimmed = model.trim();
  if (!trimmed) return undefined;
  const lower = trimmed.toLowerCase();
  if (lower === 'model not stated' || lower === 'not stated') return undefined;
  return trimmed;
}

const LOW_GRAPHIC_PATTERN =
  /\b(pixel[\s-]?art|pixelated|8[\s-]?bit|16[\s-]?bit|sixteen[\s-]?bit|1[\s-]?bit|2[\s-]?bit|4[\s-]?bit|low[\s-]?res|ascii|text[\s-]?based|text adventure|interactive fiction|batch script|batch file|\.bat\b|quickbasic|dos game|trivia|quiz|jeopardy|hangman|tic[\s-]?tac[\s-]?toe|noughts and crosses|sudoku|word search|solitaire|idle clicker|clicker game|flappy|checkers|draughts|reversi|othello|chess|wordle|crossword|minesweeper|snake game|pong clone|brick[\s-]?breaker|terminal[\s-]?style|terminal rpg|retro terminal|monochrome terminal|console[\s-]?based|nes[\s-]?style|game[\s-]?boy|atari|commodore|c64|crt terminal)\b/i;

const LOW_GRAPHIC_SERIES_PATTERN = /\bcandle\s*crypt\b/i;

const LOW_QUALITY_EXTRA_PATTERN =
  /\b(idle|clicker|plinko|slot machine|slots|bingo|roulette|blackjack|poker|emoji|flashcard|typing test|reaction test|coloring book|stickman|doodle|guess the|would you rather|spin the wheel|coin toss|dice roller|magic 8|breakout|pong|snake|tetris|match[\s-]?3|hyper[\s-]?casual|prototype|unfinished)\b/i;

const NON_BROWSER_HOST_PATTERN =
  /(^|\.)(apps\.apple\.com|play\.google\.com|store\.steampowered\.com|x\.com|twitter\.com|youtube\.com|youtu\.be|reddit\.com|discord\.gg|claude\.ai|chatgpt\.com|notion\.site|medium\.com)$/i;

export function isLowGraphicGame(title: string, description: string, genre = ''): boolean {
  const haystack = `${title} ${description} ${genre}`;
  if (LOW_GRAPHIC_SERIES_PATTERN.test(title)) return true;
  if (/\b3d\b/i.test(haystack)) return false;
  return LOW_GRAPHIC_PATTERN.test(haystack) || LOW_QUALITY_EXTRA_PATTERN.test(haystack);
}

function isPlayableQualityGame(game: {
  title: string;
  description: string;
  genre: string;
  prompt: string;
  imageUrl: string;
  websiteUrl: string;
}): boolean {
  if (!game.imageUrl || !/^https?:\/\//i.test(game.imageUrl)) return false;
  if (!game.websiteUrl || !/^https?:\/\//i.test(game.websiteUrl)) return false;
  try {
    const hostname = new URL(game.websiteUrl).hostname;
    if (NON_BROWSER_HOST_PATTERN.test(hostname)) return false;
  } catch {
    return false;
  }
  if ((game.description || '').trim().length < 40) return false;
  if ((game.prompt || '').trim().length < 25) return false;
  return !isLowGraphicGame(game.title, game.description, game.genre);
}

const VIBEMODE_APPS: ShowcaseProject[] = (vibemodeAppsRaw as RawVibeModeApp[])
  .filter(
    (item) =>
      Boolean(item.imageUrl && /^https?:\/\//i.test(item.imageUrl)) &&
      Boolean(item.websiteUrl && /^https?:\/\//i.test(item.websiteUrl))
  )
  .map((item, idx) => {
    const cleanModel = cleanModelLabel(item.model);
    const yearMatch = item.added.match(/^(\d{4})/);
    const year = yearMatch ? Number(yearMatch[1]) : 2026;
    const summary =
      item.description.length > 140
        ? `${item.description.slice(0, 137).trim()}...`
        : item.description;

    const highlights = [`Segment: ${item.segment}`];
    if (item.views > 0) {
      highlights.push(`${item.views.toLocaleString()} visits · ${item.saves.toLocaleString()} saves`);
    } else if (item.saves > 0) {
      highlights.push(`${item.saves.toLocaleString()} community saves`);
    }
    if (cleanModel) {
      highlights.push(`Built with ${cleanModel}`);
    }
    if (item.styles && item.styles.length > 0) {
      highlights.push(`Style: ${item.styles.slice(0, 2).join(', ')}`);
    }

    return {
      id: `vm-${item.slug}`,
      index: String(idx + 1).padStart(2, '0'),
      title: item.title,
      category: item.category,
      genre: item.segment,
      model: cleanModel,
      plays: item.plays,
      likes: item.saves > 0 ? item.saves : 0,
      isNew: false,
      summary,
      description: item.description,
      prompt: item.prompt,
      promptWords: countPromptWords(item.prompt),
      year,
      released: formatAddedDate(item.added),
      author: item.author,
      highlights,
      websiteUrl: item.websiteUrl,
      imageUrl: item.imageUrl,
      imageAlt: `Preview of ${item.title}, a ${item.segment.toLowerCase()} ${item.category.toLowerCase()} by ${item.author}`,
      featured: item.featured,
      span: 'normal',
      source: 'vibemode',
      ...(item.styles ? { styles: item.styles } : {}),
    };
  });

const VIBEGAMER_MULTIPLAYER_GAMES: ShowcaseProject[] = (
  vibegamerMultiplayerRaw as RawVibeGamerGame[]
)
  .filter((game) => isPlayableQualityGame(game))
  .map((game, idx) => {
    const cleanModel = cleanModelLabel(game.model);
    const yearMatch = game.added.match(/^(\d{4})/);
    const year = yearMatch ? Number(yearMatch[1]) : 2026;
    const summary =
      game.description.length > 140
        ? `${game.description.slice(0, 137).trim()}...`
        : game.description;

    const highlights = [
      'Multiplayer browser game',
      game.highGraphics ? 'High-graphics 3D visuals' : `Genre: ${game.genre}`,
      game.plays > 0
        ? `${game.plays.toLocaleString()} plays${game.likes && game.likes > 0 ? ` · ${game.likes.toLocaleString()} likes` : ''}`
        : 'Top-rated community multiplayer pick',
    ];
    if (cleanModel) {
      highlights.push(`Built with ${cleanModel}`);
    }

    return {
      id: `vg-${game.slug}`,
      index: String(idx + 1).padStart(2, '0'),
      title: game.title,
      category: 'Game',
      genre: game.genre,
      model: cleanModel,
      plays: game.plays,
      likes: typeof game.likes === 'number' && game.likes > 0 ? game.likes : 0,
      isNew: false,
      summary,
      description: game.description,
      prompt: game.prompt,
      promptWords: countPromptWords(game.prompt),
      year,
      released: formatAddedDate(game.added),
      author: game.author,
      highlights,
      websiteUrl: game.websiteUrl,
      imageUrl: game.imageUrl,
      imageAlt: `Screenshot of ${game.title}, a multiplayer ${game.genre.toLowerCase()} game by ${game.author}`,
      featured: true,
      span: 'normal',
      source: 'vibegamer',
      multiplayer: game.multiplayer,
      highGraphics: game.highGraphics,
      ...(game.tags ? { tags: game.tags } : {}),
    };
  });

const IMPORTED_GAMES: ShowcaseProject[] = (importedGamesRaw as RawImportedGame[])
  .filter((game) => isPlayableQualityGame(game))
  .map((game, idx) => {
    const cleanModel = cleanModelLabel(game.model);
    const yearMatch = game.added.match(/^(\d{4})/);
    const year = yearMatch ? Number(yearMatch[1]) : 2026;
    const summary =
      game.description.length > 140
        ? `${game.description.slice(0, 137).trim()}...`
        : game.description;

    return {
      id: `opg-${game.slug}`,
      index: String(idx + 1).padStart(2, '0'),
      title: game.title,
      category: 'Game',
      genre: game.genre,
      model: cleanModel,
      plays: game.plays,
      isNew: game.plays === 0,
      summary,
      description: game.description,
      prompt: game.prompt,
      promptWords: countPromptWords(game.prompt),
      year,
      released: formatAddedDate(game.added),
      author: game.author,
      highlights: [
        `Genre: ${game.genre}`,
        cleanModel ? `Built with ${cleanModel}` : 'Browser-playable AI-built game',
        game.plays > 0
          ? `${game.plays.toLocaleString()} recorded plays`
          : 'Newly added to the showcase',
      ],
      websiteUrl: game.websiteUrl,
      imageUrl: game.imageUrl,
      imageAlt: `Screenshot of ${game.title}, a ${game.genre.toLowerCase()} game by ${game.author}`,
      span: 'normal',
      source: 'onepromptgame',
    };
  }
);

const PROMPTSHIPPED_GAMES: ShowcaseProject[] = (promptshippedGamesRaw as RawPromptShippedGame[])
  .filter((game) => isPlayableQualityGame(game))
  .map((game, idx) => {
    const cleanModel = cleanModelLabel(game.model);
    const yearMatch = game.added.match(/^(\d{4})/);
    const year = yearMatch ? Number(yearMatch[1]) : 2026;
    const summary =
      game.description.length > 140
        ? `${game.description.slice(0, 137).trim()}...`
        : game.description;

    return {
      id: `ps-${game.slug}`,
      index: String(idx + 1).padStart(2, '0'),
      title: game.title,
      category: 'Game',
      genre: game.genre,
      model: cleanModel,
      plays: game.plays,
      isNew: game.plays === 0,
      summary,
      description: game.description,
      prompt: game.prompt,
      promptWords: countPromptWords(game.prompt),
      year,
      released: formatAddedDate(game.added),
      author: game.author,
      highlights: [
        `Genre: ${game.genre}`,
        cleanModel ? `Built with ${cleanModel}` : 'Browser-playable AI-built game',
        'Featured in the PromptShipped directory',
      ],
      websiteUrl: game.websiteUrl,
      imageUrl: game.imageUrl,
      imageAlt: `Screenshot of ${game.title}, a ${game.genre.toLowerCase()} game by ${game.author}`,
      featured: game.featured,
      span: 'normal',
      source: 'promptshipped',
    };
  }
);

const CURATED_EXTRAS: ShowcaseProject[] = [
  {
    id: 'orbital-drift',
    index: '01',
    title: 'Orbital Drift',
    category: 'Game',
    genre: 'Arcade',
    plays: 1840,
    summary: 'Gravity-slingshot arcade game played around a single basalt core.',
    description:
      'Launch compact probes tangent to a central mass, bend trajectories across layered orbital rings, and collect calibration beacons before momentum carries you out of bounds.',
    prompt:
      'Build a minimalist 2D orbital slingshot game where you click to launch a small probe around a dark planet, curve past concentric rings, capture floating beacons, and track your best run.',
    promptWords: 32,
    year: 2026,
    released: 'December 2026',
    author: 'Maya Takahashi',
    highlights: [
      'Real-time inverse-square gravity physics on a 60fps canvas',
      'Single-click launch mechanic with trajectory trail rendering',
      'Automatic local best-score persistence across runs',
    ],
    imageUrl: '/src/assets/images/game_orbital_arcade_1798351921128.jpg',
    imageAlt:
      'Sleek white and coral starship tracing a glowing blue plasma arc through golden boost rings around a cerulean planet',
    demoKey: 'orbital',
    featured: true,
    span: 'normal',
  },
  {
    id: 'tactile-grid',
    index: '02',
    title: 'Tactile Grid',
    category: 'Game',
    genre: 'Puzzle',
    plays: 1290,
    summary: 'Architectural light-conduit puzzle built from rotating frosted blocks.',
    description:
      'Rotate precision geometric segments to complete an unbroken beam from emitter to receiver. Calm spatial feedback rewards economy of movement rather than twitch speed.',
    prompt:
      'Design an isometric-inspired minimalist tile rotation puzzle where clicking segments aligns luminous optical channels from start to finish in as few moves as possible.',
    promptWords: 24,
    year: 2026,
    released: 'November 2026',
    author: 'Devon Patel',
    highlights: [
      'Connected graph traversal highlights live energized channels immediately',
      'Move counter and instant completion recognition on every solve',
      'Deterministic reset and quick scramble for fresh layouts',
    ],
    imageUrl: '/src/assets/images/game_isometric_puzzle_1798351922592.jpg',
    imageAlt:
      'Sunlit isometric architectural puzzle of coral arches, mint glass cubes, and a golden light beam set against pale sky blue',
    demoKey: 'tactile',
    span: 'normal',
  },
];

const RAW_INITIAL_PROJECTS: ShowcaseProject[] = [
  ...VIBEGAMER_MULTIPLAYER_GAMES,
  ...VIBEMODE_APPS,
  ...IMPORTED_GAMES,
  ...CURATED_EXTRAS,
  ...PROMPTSHIPPED_GAMES,
];

const seenUrls = new Set<string>();
const seenTitleKeys = new Set<string>();

export const INITIAL_PROJECTS: ShowcaseProject[] = RAW_INITIAL_PROJECTS.filter((project) => {
  const titleKey = `${project.category}:${project.title.trim().toLowerCase()}`;
  const urlKey = project.websiteUrl ? project.websiteUrl.trim().toLowerCase().replace(/\/+$/, '') : '';
  if (seenTitleKeys.has(titleKey)) return false;
  if (urlKey && seenUrls.has(urlKey)) return false;
  seenTitleKeys.add(titleKey);
  if (urlKey) seenUrls.add(urlKey);
  return true;
}).map((project, idx) => {
  const audited = auditProjectPrompt({
    id: project.id,
    title: project.title,
    category: project.category,
    genre: project.genre,
    model: project.model,
    author: project.author,
    description: project.description,
    prompt: project.prompt,
    styles: project.styles,
    tags: project.tags,
    multiplayer: project.multiplayer,
    highGraphics: project.highGraphics,
    websiteUrl: project.websiteUrl,
  });
  return {
    ...project,
    index: String(idx + 1).padStart(2, '0'),
    prompt: audited.prompt,
    promptWords: audited.promptWords,
    originalPrompt: audited.originalPrompt,
    promptSource: audited.promptSource,
  };
});

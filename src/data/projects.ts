import importedGamesRaw from './importedGames.json';
import promptshippedGamesRaw from './promptshippedGames.json';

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
  isNew?: boolean;
  summary: string;
  description: string;
  prompt: string;
  promptWords: number;
  year: number;
  released: string;
  author: string;
  highlights: string[];
  websiteUrl?: string;
  ownerId?: string;
  imageUrl?: string;
  imageAlt?: string;
  proceduralVariant?: ProceduralVariant;
  demoKey?: DemoKey;
  featured?: boolean;
  span?: 'wide' | 'normal';
  isUserSubmitted?: boolean;
  source?: 'onepromptgame' | 'promptshipped' | 'curated';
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

export function isLowGraphicGame(title: string, description: string, genre = ''): boolean {
  const haystack = `${title} ${description} ${genre}`;
  if (LOW_GRAPHIC_SERIES_PATTERN.test(title)) return true;
  if (/\b3d\b/i.test(haystack)) return false;
  return LOW_GRAPHIC_PATTERN.test(haystack);
}

const IMPORTED_GAMES: ShowcaseProject[] = (importedGamesRaw as RawImportedGame[])
  .filter((game) => !isLowGraphicGame(game.title, game.description, game.genre))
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
  .filter((game) => !isLowGraphicGame(game.title, game.description, game.genre))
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
  {
    id: 'sound-loom',
    index: '03',
    title: 'Sound Loom',
    category: 'App',
    summary: 'Four-voice spatial step sequencer powered by the Web Audio API.',
    description:
      'A distraction-free musical sketchpad inspired by tactile glass hardware. Toggle steps across four harmonic registers, adjust tempo cleanly, and hear immediate synthesized playback with zero external samples.',
    prompt:
      'Create a sleek dark-mode step sequencer app with four pentatonic synth tracks across eight steps, play and pause controls, a tempo slider, and instant browser audio synthesis.',
    promptWords: 27,
    year: 2026,
    released: 'December 2026',
    author: 'Jonas Lindholm',
    highlights: [
      'Four-register Web Audio oscillator engine with soft envelopes',
      'Interactive 8-step playback matrix with live column tracking',
      'Tempo adjustment from 70 to 160 BPM with one-click preset clear',
    ],
    imageUrl: '/src/assets/images/app_prompt_studio_1798351920717.jpg',
    imageAlt:
      'Floating glass step sequencer synthesizer tablet displaying coral, blue, mint, and amber illuminated pads on a bright studio surface',
    demoKey: 'sound',
    span: 'normal',
  },
  {
    id: 'grid-balance',
    index: '04',
    title: 'Grid Balance',
    category: 'Dashboard',
    summary: 'Interactive regional microgrid dispatch and frequency monitor.',
    description:
      'Model supply-demand equilibrium across solar, wind, and hydro arrays in real time. Drag generation sliders to watch load distribution curves and net reserve capacity recalibrate immediately.',
    prompt:
      'Build an ultra-clean renewable energy grid dashboard with live sliders for solar, wind, hydro, and demand that dynamically update the 24-hour dispatch curve and reserve surplus.',
    promptWords: 27,
    year: 2026,
    released: 'November 2026',
    author: 'Elena Rostova',
    highlights: [
      'Live multi-source dispatch curve calculated on every slider change',
      'Tabular numeric readouts for megawatt balance and grid frequency',
      'Clear surplus, balanced, and deficit labeling paired with visual state',
    ],
    imageUrl: '/src/assets/images/dashboard_energy_ui_1798351923820.jpg',
    imageAlt:
      'Floating dark rounded energy analytics dashboard displaying crisp emerald, blue, and amber renewable dispatch spline charts',
    demoKey: 'grid',
    span: 'normal',
  },
  {
    id: 'chrono-ledger',
    index: '05',
    title: 'Chrono Ledger',
    category: 'App',
    summary: 'Minimal deep-work cadence planner with floating focus blocks.',
    description:
      'Replace fragmented to-do lists with quiet proportional time blocks. Visualize weekly focus intensity against recovery windows using calm frosted bar geometry.',
    prompt:
      'Make a calm daily focus planner app that lets you allocate deep-work blocks across the day and summarizes weekly rhythm with clean vertical bars and minimal typography.',
    promptWords: 27,
    year: 2026,
    released: 'October 2026',
    author: 'Claire Beauregard',
    highlights: [
      'Proportional block allocation designed for 90-minute focus cycles',
      'Keyboard-friendly quick entry with instant daily duration totals',
      'High-contrast obsidian palette suited for low-light desk environments',
    ],
    imageUrl: '/src/assets/images/app_focus_workspace_1798351923794.jpg',
    imageAlt:
      'Clean white floating calendar and focus workspace window arranged with pastel coral, periwinkle, sage, and sand time blocks',
    span: 'normal',
  },
  {
    id: 'solstice-dial',
    index: '06',
    title: 'Solstice Dial',
    category: 'Dashboard',
    summary: 'Clean daylight azimuth and twilight horizon tracker for photographers.',
    description:
      'Inspect golden hour, civil twilight, and solar altitude arcs across any latitude with a crisp monochrome compass interface free of visual clutter.',
    prompt:
      'Design a minimalist solar elevation and twilight dashboard showing a curved horizon arc, current solar azimuth angle, and concise daylight duration metrics.',
    promptWords: 22,
    year: 2026,
    released: 'October 2026',
    author: 'Henrik Solberg',
    highlights: [
      'Smooth vector solar path geometry with twilight angle bands',
      'Tabular timestamps for sunrise, solar noon, and dusk transitions',
      'Instant latitude preset comparison for northern and equatorial cities',
    ],
    imageUrl: '/src/assets/images/dashboard_solar_weather_1798351923235.jpg',
    imageAlt:
      'Framed dark graphite solar azimuth and atmospheric arc dashboard over a cobalt-to-amber golden-hour horizon gradient',
    proceduralVariant: 'solar-arc',
    span: 'normal',
  },
  {
    id: 'wind-corridor',
    index: '07',
    title: 'Wind Corridor',
    category: 'Dashboard',
    summary: 'Coastal anemometer sweep dashboard for small-vessel route planning.',
    description:
      'Track vector wind gusts, barometric slope, and wave cadence through a calm polar radar frame built for rapid glance readability on deck or desktop.',
    prompt:
      'Build a coastal wind and swell dashboard featuring a clean monochrome polar vector ring, directional heading indicators, and compact pressure trend values.',
    promptWords: 22,
    year: 2026,
    released: 'September 2026',
    author: 'Tomasz Kowalski',
    highlights: [
      'Polar bearing ring displaying directional gust spread clearly',
      'Compact tabular barometric history with zero chart clutter',
      'Accessible contrast tuned for dusk and bright outdoor screens',
    ],
    proceduralVariant: 'radar-field',
    span: 'normal',
  },
  {
    id: 'folio-press',
    index: '08',
    title: 'Folio Press',
    category: 'App',
    summary: 'Distraction-free monograph composer with instant grid preview.',
    description:
      'Draft structured essays and release notes in a focused left pane while live Swiss column proportions update silently alongside your prose.',
    prompt:
      'Build a clean markdown writing app that pairs a calm monospace editor with a synchronized architectural grid preview and one-click HTML export.',
    promptWords: 22,
    year: 2026,
    released: 'August 2026',
    author: 'Nadia Benali',
    highlights: [
      'Balanced split editing layout with generous reading measure',
      'Live word count and reading-time calculation in tabular figures',
      'Automatic local draft saving without requiring an account',
    ],
    proceduralVariant: 'monolith-grid',
    span: 'normal',
  },
];

export const INITIAL_PROJECTS: ShowcaseProject[] = [
  ...IMPORTED_GAMES,
  ...CURATED_EXTRAS,
  ...PROMPTSHIPPED_GAMES,
].map((project, idx) => ({
  ...project,
  index: String(idx + 1).padStart(2, '0'),
}));

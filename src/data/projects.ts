export type ProjectCategory = 'Game' | 'App' | 'Dashboard';

export type DemoKey = 'orbital' | 'tactile' | 'sound' | 'grid';

export type ProceduralVariant = 'vector-chess' | 'solar-arc' | 'radar-field' | 'monolith-grid';

export interface ShowcaseProject {
  id: string;
  index: string;
  title: string;
  category: ProjectCategory;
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
}

export const HERO_FEATURE_IMAGE = {
  url: '/src/assets/images/hero_showcase_monolith_1798348828481.jpg',
  alt: 'Frameless smoked-glass architectural display monolith floating over a matte obsidian stone plinth showing hairline orbital geometry',
};

export const INITIAL_PROJECTS: ShowcaseProject[] = [
  {
    id: 'neon-velocity',
    index: '01',
    title: 'Neon Velocity',
    category: 'Game',
    summary: 'High-speed anti-gravity hover racer carved across elevated twilight skyways.',
    description:
      'Drift smoothly through banking neon curves, chain boost pads at apex angles, and chase faster split times above a misty coastal skyline.',
    prompt:
      'Build a sleek futuristic hover-racing game on an elevated neon highway above a twilight city with drifting boosts, speed trails, lap timer, and instant restart.',
    promptWords: 27,
    year: 2026,
    released: 'December 2026',
    author: 'Kenji Sato',
    highlights: [
      'Responsive drift steering with slip-angle boost charging',
      'Glowing cyan and violet plasma trails along banked turns',
      'Live split-time comparisons across three difficulty tiers',
    ],
    imageUrl: '/src/assets/images/game_neon_velocity_1798353077883.jpg',
    imageAlt:
      'Matte white and indigo futuristic hovercraft drifting around an elevated neon violet and cyan highway curve above a misty twilight skyline',
    span: 'normal',
  },
  {
    id: 'skyline-courier',
    index: '02',
    title: 'Skyline Courier',
    category: 'Game',
    summary: 'Fluid rooftop parkour runner leaping between glowing sunset skyscrapers.',
    description:
      'Time your jumps across jump pads, vault rooftop relays, and maintain top momentum before dusk sweeps over the glass skyline.',
    prompt:
      'Create a fast-paced rooftop parkour runner set at sunset with glass skyscrapers, glowing cyan jump pads, double-jump flow, combo scoring, and clean one-button controls.',
    promptWords: 25,
    year: 2026,
    released: 'December 2026',
    author: 'Lucas Meyer',
    highlights: [
      'Kinetic momentum curve with forgiving coyote-time jumps',
      'Procedural skyline segments that escalate smoothly in speed',
      'Glowing pad chains reward clean uninterrupted runs',
    ],
    imageUrl: '/src/assets/images/game_skyline_courier_1798353079397.jpg',
    imageAlt:
      'Agile runner silhouette leaping mid-air from a glowing cyan jump pad between futuristic glass skyscrapers at electric sunset',
    span: 'normal',
  },
  {
    id: 'prism-breaker',
    index: '03',
    title: 'Prism Breaker',
    category: 'Game',
    summary: 'Crystalline brick-breaker packed with ricochet physics and prism shards.',
    description:
      'Deflect a charged energy sphere through layered amethyst and sapphire crystal walls, triggering chain shatters and multi-ball cascades inside a dark glass arena.',
    prompt:
      'Design a sleek arcade brick-breaker game inside a dark glass chamber where a glowing energy ball shatters translucent purple and blue crystal blocks with crisp physics.',
    promptWords: 27,
    year: 2026,
    released: 'December 2026',
    author: 'Priya Nair',
    highlights: [
      'Precision paddle deflection angles for bank-shot mastery',
      'Refractive crystal shard particles with subtle screen kick',
      'Wave-based stage layouts with escalating armored cores',
    ],
    imageUrl: '/src/assets/images/game_prism_breaker_1798353079753.jpg',
    imageAlt:
      'Luminous cyan energy sphere shattering floating translucent amethyst and sapphire crystal blocks with rainbow refraction',
    span: 'normal',
  },
  {
    id: 'drift-canyon',
    index: '04',
    title: 'Drift Canyon',
    category: 'Game',
    summary: 'Desert off-road stunt rally built around huge twilight canyon jumps.',
    description:
      'Launch a nimble electric rally buggy over sculpted sandstone ramps, balance pitch mid-air, and land cleanly in a golden sunset dust plume.',
    prompt:
      'Make a 2D physics off-road stunt driving game set in a twilight sandstone canyon with suspension tuning, air-flip bonuses, glowing headlights, and checkpoint races.',
    promptWords: 25,
    year: 2026,
    released: 'December 2026',
    author: 'Mateo Silva',
    highlights: [
      'Tuned spring-damper suspension across uneven canyon ridges',
      'Mid-air pitch rotation unlocks smooth-landing speed bursts',
      'Dynamic sunset dust clouds trail every slide and landing',
    ],
    imageUrl: '/src/assets/images/game_drift_canyon_1798353079998.jpg',
    imageAlt:
      'Futuristic electric rally buggy launching off a sandstone canyon ramp at twilight with amber headlights and sunlit dust plumes',
    span: 'normal',
  },
  {
    id: 'signal-spire',
    index: '05',
    title: 'Signal Spire',
    category: 'Game',
    summary: 'Tactical sci-fi tower defense across illuminated volcanic basalt islands.',
    description:
      'Place cobalt laser spires along winding circuit lanes, balance range against fire rate, and hold back escalating drone waves before they breach the core.',
    prompt:
      'Build a minimalist sci-fi tower defense game on dark volcanic islands with glowing circuit lanes, upgradeable laser spires, wave previews, and fast-forward toggle.',
    promptWords: 24,
    year: 2026,
    released: 'December 2026',
    author: 'Hannah Lind',
    highlights: [
      'Three interlocking turret classes with crisp beam feedback',
      'Wave preview rail helps plan optimal chokepoint upgrades',
      'Snappy speed controls for rapid strategic iteration',
    ],
    imageUrl: '/src/assets/images/game_signal_spire_1798353079166.jpg',
    imageAlt:
      'Isometric cobalt and white laser defense spires firing violet and mint beams along a glowing circuit path on volcanic basalt islands',
    span: 'normal',
  },
  {
    id: 'orbital-drift',
    index: '06',
    title: 'Orbital Drift',
    category: 'Game',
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
    index: '07',
    title: 'Tactile Grid',
    category: 'Game',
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
    id: 'hex-endgame',
    index: '08',
    title: 'Hex Endgame',
    category: 'Game',
    summary: 'Turn-based territory strategy played on a compact nineteen-cell board.',
    description:
      'Connect opposite edges across a sleek hexagonal lattice before your opponent closes the bridge. Every move shifts neighborhood control clearly with restrained visual contrast.',
    prompt:
      'Create a minimalist abstract strategy game on a hexagonal board where players claim adjacent tiles to link opposing sides with clean geometry and subtle move highlights.',
    promptWords: 26,
    year: 2026,
    released: 'November 2026',
    author: 'Sora Watanabe',
    highlights: [
      'Pure geometric hex board crisp at every display scale',
      'Clean two-player local alternation with immediate victory trace',
      'Minimal undo history for studying tactical forks',
    ],
    imageUrl: '/src/assets/images/game_hex_endgame_1798353078071.jpg',
    imageAlt:
      'Isometric glowing obsidian hexagonal strategy board floating in deep space with electric violet and cyan energy bridges',
    proceduralVariant: 'vector-chess',
    span: 'normal',
  },
  {
    id: 'sound-loom',
    index: '09',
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
    index: '10',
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
    index: '11',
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
    index: '12',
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
    index: '13',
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
    index: '14',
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

export function countPromptWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

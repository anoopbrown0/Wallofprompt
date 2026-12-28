import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { ProjectCategory } from '../data/projects';

export type CarouselTargetFilter = 'All' | ProjectCategory;

interface HeroSlide {
  id: string;
  label: string;
  kicker: string;
  headline: string;
  accent: string;
  subtitle: string;
  highlights: string[];
  ctaLabel: string;
  targetFilter: CarouselTargetFilter;
  imageUrl: string;
  imageAlt: string;
  frameTitle: string;
  frameMeta: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'games',
    label: 'Games',
    kicker: 'Prompt-Built Games',
    headline: 'Showcase your best',
    accent: 'playable games',
    subtitle: 'Discover high-ranking browser worlds, racers, and arcade hits built from a single prompt.',
    highlights: [
      '120+ live playable games ready to launch',
      'Copy any working prompt in one click',
      'Real play counts powering the leaderboard',
    ],
    ctaLabel: 'Explore Games',
    targetFilter: 'Game',
    imageUrl: '/src/assets/images/hero_slide_games_1798366321867.jpg',
    imageAlt: 'Obsidian sculpted game controller with gold accents and smoked-glass game frames',
    frameTitle: 'Top Ranked Games',
    frameMeta: 'Updated by real plays',
  },
  {
    id: 'websites',
    label: 'Websites',
    kicker: 'Featured Websites',
    headline: 'Turn sharp ideas into',
    accent: 'standout websites',
    subtitle: 'Editorial sites, launches, and portfolios crafted to ship fast with unforgettable polish.',
    highlights: [
      'Curated layouts across genres and styles',
      'Direct links to inspect every live site',
      'Clean prompts ready to remix and adapt',
    ],
    ctaLabel: 'Explore Showcase',
    targetFilter: 'All',
    imageUrl: '/src/assets/images/hero_slide_websites_1798366323876.jpg',
    imageAlt: 'Floating smoked-glass browser windows framed in brushed champagne gold',
    frameTitle: 'Website Showcase',
    frameMeta: 'Curated live launches',
  },
  {
    id: 'apps',
    label: 'Apps',
    kicker: 'Utility & Creative Apps',
    headline: 'Build and share your',
    accent: 'sharpest apps',
    subtitle: 'Focused everyday tools and interactive studio apps engineered to feel effortless.',
    highlights: [
      'Interactive demos right inside the viewer',
      'Bookmark favorite prompts to your library',
      'Publish your own build in seconds',
    ],
    ctaLabel: 'Explore Apps',
    targetFilter: 'App',
    imageUrl: '/src/assets/images/hero_slide_apps_1798366323599.jpg',
    imageAlt: 'Matte black smartphone and frosted-glass mobile cards with subtle gold trim',
    frameTitle: 'Interactive Apps',
    frameMeta: 'Built for everyday use',
  },
  {
    id: 'dashboards',
    label: 'Dashboards',
    kicker: 'Analytics & Interfaces',
    headline: 'Shape complex data into',
    accent: 'living dashboards',
    subtitle: 'Crisp visual interfaces that transform dense metrics into calm, instant clarity.',
    highlights: [
      'Real-time interactive sliders & controls',
      'Minimal typography with tabular precision',
      'Dark and light theme ready out of the box',
    ],
    ctaLabel: 'Explore Dashboards',
    targetFilter: 'Dashboard',
    imageUrl: '/src/assets/images/hero_slide_dashboards_1798366324079.jpg',
    imageAlt: 'Smoked-glass analytics panels displaying minimal golden spline curves',
    frameTitle: 'Living Dashboards',
    frameMeta: 'High-clarity interfaces',
  },
];

const AUTO_SLIDE_MS = 8500;

interface HeroCarouselProps {
  onSelectFilter: (filter: CarouselTargetFilter) => void;
  onOpenSubmit: () => void;
}

export function HeroCarousel({ onSelectFilter, onOpenSubmit }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [paused, activeIndex]);

  const goTo = (nextIdx: number) => {
    setActiveIndex((nextIdx + SLIDES.length) % SLIDES.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 42) return;
    goTo(delta < 0 ? activeIndex + 1 : activeIndex - 1);
  };

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured prompt showcase categories"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden bg-[#09090D] border-b border-white/[0.08] flex flex-col justify-between group"
    >
      {/* Obsidian architectural glow & hairline sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(58%_68%_at_76%_46%,rgba(212,175,55,0.14),transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#0A0A0F_0%,#09090D_60%,#0B0B10_100%)] opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E5C168]/35 to-transparent"
      />

      {/* Side navigation arrows */}
      <button
        type="button"
        onClick={() => goTo(activeIndex - 1)}
        aria-label="Previous slide"
        className="hidden xl:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full items-center justify-center bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.12] hover:border-[#E5C168]/45 text-white/70 hover:text-[#FDE68A] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all duration-300 backdrop-blur-md"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => goTo(activeIndex + 1)}
        aria-label="Next slide"
        className="hidden xl:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full items-center justify-center bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.12] hover:border-[#E5C168]/45 text-white/70 hover:text-[#FDE68A] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all duration-300 backdrop-blur-md"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Hostinger-inspired 2-column split hero */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 pb-8 lg:pt-12 lg:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left column: High-clarity editorial copy, checklist & CTAs */}
          <div className="lg:col-span-6 grid">
            {SLIDES.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={slide.id}
                  aria-hidden={!isActive}
                  className={`col-start-1 row-start-1 space-y-5 transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive
                      ? 'opacity-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 translate-y-2 pointer-events-none'
                  }`}
                >
                  <p className="text-[13px] font-semibold tracking-[0.02em] text-[#E5C168]">
                    {slide.kicker}
                  </p>

                  <h1 className="font-display text-[2.2rem] sm:text-[2.75rem] lg:text-[3.15rem] font-bold tracking-[-0.032em] leading-[1.07] text-white text-balance">
                    {slide.headline}{' '}
                    <span className="bg-gradient-to-r from-[#FFF3C4] via-[#E5C168] to-[#C29330] bg-clip-text text-transparent">
                      {slide.accent}
                    </span>
                  </h1>

                  <p className="text-[15.5px] sm:text-[16px] text-[#B4B9C6] leading-relaxed max-w-lg">
                    {slide.subtitle}
                  </p>

                  {/* Scannable checkmark highlights */}
                  <ul className="space-y-2.5 pt-0.5">
                    {slide.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-[14px] text-[#E4E4E7]"
                      >
                        <span className="w-5 h-5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 text-[#FDE68A]" strokeWidth={2.75} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => {
                        onSelectFilter(slide.targetFilter);
                        document.getElementById('wall')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#F3D88B] via-[#D4AF37] to-[#B88924] hover:brightness-105 active:scale-[0.98] text-[#0A0A0D] text-[14px] font-bold shadow-[0_12px_28px_-8px_rgba(212,175,55,0.52)] transition-all whitespace-nowrap"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      tabIndex={isActive ? 0 : -1}
                      onClick={onOpenSubmit}
                      className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.15] hover:border-[#E5C168]/40 text-white text-[14px] font-semibold transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Submit Build</span>
                    </button>
                  </div>

                  <p className="text-[12.5px] text-[#7E8494]">
                    Free to browse, play &amp; copy prompts · Updated daily
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right column: Framed smoked-glass visual showcase */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden bg-[#101016] border border-white/[0.13] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.92)] aspect-[16/10]">
              {SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <div
                    key={slide.id}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 transition-opacity duration-[1300ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <img
                      src={slide.imageUrl}
                      alt={slide.imageAlt}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover object-center transition-transform duration-[9000ms] ease-out will-change-transform ${
                        isActive ? 'scale-[1.045]' : 'scale-100'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#09090D]/82 via-transparent to-[#09090D]/12"
                    />
                    <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                      <div>
                        <p className="font-display text-[17px] font-bold tracking-[-0.02em] text-white">
                          {slide.frameTitle}
                        </p>
                        <p className="text-[12.5px] text-[#D1D5DB]">{slide.frameMeta}</p>
                      </div>
                      <span className="text-[12px] font-semibold text-[#FDE68A] tabular-nums shrink-0">
                        0{idx + 1} / 0{SLIDES.length}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Subtle gold top hairline sheen inside visual frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-[#FDE68A]/45 to-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Calm slide category tabs with smooth gold progress fill */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-5 flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar">
        {SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Show ${slide.label} banner`}
              aria-current={isActive ? 'true' : undefined}
              className={`group/tab relative pb-2 text-[12.5px] font-semibold tracking-[0.01em] transition-colors duration-300 whitespace-nowrap shrink-0 ${
                isActive ? 'text-[#FDE68A]' : 'text-white/50 hover:text-white/85'
              }`}
            >
              <span>{slide.label}</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-white/15 overflow-hidden"
              >
                {isActive && (
                  <span
                    key={`${slide.id}-${activeIndex}`}
                    style={{ animationPlayState: paused ? 'paused' : 'running' }}
                    className="block h-full w-full bg-gradient-to-r from-[#FDE68A] to-[#C89B3C] animate-hero-progress"
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

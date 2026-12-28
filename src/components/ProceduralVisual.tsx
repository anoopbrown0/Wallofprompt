import type { ProceduralVariant } from '../data/projects';

interface ProceduralVisualProps {
  variant: ProceduralVariant;
  className?: string;
}

export function ProceduralVisual({ variant, className = '' }: ProceduralVisualProps) {
  if (variant === 'solar-arc') {
    return (
      <div
        className={`relative w-full h-full bg-[#F5F5F4] dark:bg-[#101015] overflow-hidden flex items-center justify-center ${className}`}
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_72%,rgba(212,175,55,0.2),transparent_62%)] dark:bg-[radial-gradient(circle_at_50%_72%,rgba(212,175,55,0.24),transparent_62%)]" />
        <svg viewBox="0 0 480 320" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="horizonGlowDark" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(229,193,104,0)" />
              <stop offset="50%" stopColor="rgba(243,216,139,0.9)" />
              <stop offset="100%" stopColor="rgba(229,193,104,0)" />
            </linearGradient>
            <linearGradient id="horizonGlowLight" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(184,137,36,0)" />
              <stop offset="50%" stopColor="rgba(184,137,36,0.8)" />
              <stop offset="100%" stopColor="rgba(184,137,36,0)" />
            </linearGradient>
          </defs>
          <line x1="40" y1="224" x2="440" y2="224" stroke="url(#horizonGlowLight)" strokeWidth="1.6" className="dark:hidden" />
          <line x1="40" y1="224" x2="440" y2="224" stroke="url(#horizonGlowDark)" strokeWidth="1.6" className="hidden dark:inline" />
          <path d="M 80 224 A 160 160 0 0 1 400 224" fill="none" stroke="currentColor" className="text-[#0A0A0D]/14 dark:text-white/14" strokeWidth="1" />
          <path d="M 122 224 A 118 118 0 0 1 358 224" fill="none" stroke="currentColor" className="text-[#0A0A0D]/12 dark:text-white/10" strokeWidth="1" strokeDasharray="3 6" />
          <path d="M 96 224 Q 240 16 384 224" fill="none" stroke="currentColor" className="text-[#0A0A0D]/40 dark:text-white/45" strokeWidth="1.5" />
          <path d="M 96 224 Q 168 120 218 122" fill="none" stroke="currentColor" className="text-[#B88924] dark:text-[#E5C168]" strokeWidth="2.6" />
          <circle cx="218" cy="122" r="16" className="fill-[#D4AF37]/20 dark:fill-[#E5C168]/22" />
          <circle cx="218" cy="122" r="5" className="fill-[#0A0A0D] dark:fill-white" />
        </svg>
      </div>
    );
  }

  if (variant === 'vector-chess') {
    const hexCenters = [
      { x: 184, y: 112, active: false },
      { x: 240, y: 112, active: true },
      { x: 296, y: 112, active: false },
      { x: 156, y: 160, active: false },
      { x: 212, y: 160, active: true },
      { x: 268, y: 160, active: true },
      { x: 324, y: 160, active: false },
      { x: 184, y: 208, active: false },
      { x: 240, y: 208, active: true },
      { x: 296, y: 208, active: false },
      { x: 212, y: 64, active: false },
      { x: 268, y: 64, active: false },
      { x: 212, y: 256, active: false },
      { x: 268, y: 256, active: false },
    ];

    const hexPoints = (cx: number, cy: number, r = 27) =>
      Array.from({ length: 6 })
        .map((_, i) => {
          const angle = (Math.PI / 3) * i - Math.PI / 6;
          return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
        })
        .join(' ');

    return (
      <div
        className={`relative w-full h-full bg-[#F5F5F4] dark:bg-[#101015] overflow-hidden flex items-center justify-center ${className}`}
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(212,175,55,0.2),transparent_62%)] dark:bg-[radial-gradient(circle_at_50%_46%,rgba(212,175,55,0.24),transparent_62%)]" />
        <svg viewBox="0 0 480 320" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          {hexCenters.map((cell, idx) => (
            <polygon
              key={idx}
              points={hexPoints(cell.x, cell.y)}
              className={
                cell.active
                  ? 'fill-[#D4AF37]/20 stroke-[#B88924] dark:fill-[#D4AF37]/22 dark:stroke-[#E5C168]'
                  : 'fill-white/75 stroke-[#0A0A0D]/12 dark:fill-white/[0.04] dark:stroke-white/14'
              }
              strokeWidth={cell.active ? '1.8' : '1'}
            />
          ))}
          <path
            d="M 240 112 L 212 160 L 268 160 L 240 208"
            fill="none"
            stroke="currentColor"
            className="text-[#0A0A0D] dark:text-[#FDE68A]"
            strokeWidth="2.2"
          />
          <circle cx="240" cy="112" r="4.8" className="fill-[#B88924] dark:fill-white" />
          <circle cx="212" cy="160" r="3.8" className="fill-[#D4AF37] dark:fill-[#E5C168]" />
          <circle cx="268" cy="160" r="3.8" className="fill-[#D4AF37] dark:fill-[#E5C168]" />
          <circle cx="240" cy="208" r="4.8" className="fill-[#B88924] dark:fill-white" />
        </svg>
      </div>
    );
  }

  if (variant === 'radar-field') {
    const vectors = Array.from({ length: 24 }).map((_, i) => {
      const angle = (i / 24) * Math.PI * 2;
      const inner = 36;
      const length = 18 + Math.round(Math.sin(i * 1.15) * 14 + Math.cos(i * 0.45) * 10 + 18);
      return {
        x1: 240 + Math.cos(angle) * inner,
        y1: 160 + Math.sin(angle) * inner,
        x2: 240 + Math.cos(angle) * (inner + length),
        y2: 160 + Math.sin(angle) * (inner + length),
        highlight: i >= 1 && i <= 4,
      };
    });

    return (
      <div
        className={`relative w-full h-full bg-[#F5F5F4] dark:bg-[#101015] overflow-hidden flex items-center justify-center ${className}`}
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_54%_46%,rgba(212,175,55,0.18),transparent_60%)] dark:bg-[radial-gradient(circle_at_54%_46%,rgba(212,175,55,0.22),transparent_60%)]" />
        <svg viewBox="0 0 480 320" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          {[36, 68, 100, 132].map((r) => (
            <circle key={r} cx="240" cy="160" r={r} fill="none" stroke="currentColor" className="text-[#0A0A0D]/12 dark:text-white/12" strokeWidth="1" />
          ))}
          <line x1="92" y1="160" x2="388" y2="160" stroke="currentColor" className="text-[#0A0A0D]/10 dark:text-white/10" strokeWidth="1" />
          <line x1="240" y1="16" x2="240" y2="304" stroke="currentColor" className="text-[#0A0A0D]/10 dark:text-white/10" strokeWidth="1" />
          {vectors.map((v, idx) => (
            <line
              key={idx}
              x1={v.x1}
              y1={v.y1}
              x2={v.x2}
              y2={v.y2}
              stroke="currentColor"
              className={
                v.highlight
                  ? 'text-[#B88924] dark:text-[#FDE68A]'
                  : 'text-[#D4AF37]/38 dark:text-[#E5C168]/35'
              }
              strokeWidth={v.highlight ? '2.4' : '1.2'}
              strokeLinecap="round"
            />
          ))}
          <path d="M 240 160 L 312 104 A 92 92 0 0 1 330 170 Z" className="fill-[#D4AF37]/16 dark:fill-[#E5C168]/18" />
          <circle cx="240" cy="160" r="4.2" className="fill-[#0A0A0D] dark:fill-white" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full bg-[#F5F5F4] dark:bg-[#101015] overflow-hidden flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(212,175,55,0.18),transparent_58%)] dark:bg-[radial-gradient(circle_at_30%_30%,rgba(212,175,55,0.22),transparent_58%)]" />
      <svg viewBox="0 0 480 320" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <rect x="68" y="46" width="148" height="228" rx="8" className="fill-white/90 stroke-[#0A0A0D]/12 dark:fill-white/[0.05] dark:stroke-white/14" strokeWidth="1" />
        <rect x="232" y="46" width="180" height="138" rx="8" className="fill-[#D4AF37]/12 stroke-[#B88924]/50 dark:fill-[#D4AF37]/16 dark:stroke-[#E5C168]/55" strokeWidth="1.2" />
        <rect x="232" y="198" width="84" height="76" rx="8" className="fill-white/90 stroke-[#0A0A0D]/10 dark:fill-white/[0.05] dark:stroke-white/12" strokeWidth="1" />
        <rect x="328" y="198" width="84" height="76" rx="8" className="fill-white/90 stroke-[#0A0A0D]/10 dark:fill-white/[0.05] dark:stroke-white/12" strokeWidth="1" />
        <line x1="88" y1="78" x2="176" y2="78" stroke="currentColor" className="text-[#0A0A0D]/85 dark:text-white/90" strokeWidth="3" strokeLinecap="round" />
        <line x1="88" y1="100" x2="196" y2="100" stroke="currentColor" className="text-[#0A0A0D]/24 dark:text-white/24" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="88" y1="116" x2="188" y2="116" stroke="currentColor" className="text-[#0A0A0D]/18 dark:text-white/18" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="88" y1="132" x2="162" y2="132" stroke="currentColor" className="text-[#0A0A0D]/18 dark:text-white/18" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="88" y1="242" x2="132" y2="242" stroke="currentColor" className="text-[#B88924] dark:text-[#E5C168]" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M 252 152 C 282 152, 294 84, 326 84 C 358 84, 368 128, 392 104" fill="none" stroke="currentColor" className="text-[#B88924] dark:text-[#FDE68A]" strokeWidth="2.2" />
        <circle cx="326" cy="84" r="4.2" className="fill-[#B88924] dark:fill-white" />
      </svg>
    </div>
  );
}

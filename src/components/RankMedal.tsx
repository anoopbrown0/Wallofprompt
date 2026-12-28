import { Award, Gem, Medal } from 'lucide-react';

export function getRankMeta(rank: number): {
  label: string;
  medalClass: string;
  ringClass: string;
  podiumRingClass: string;
  icon: 'diamond' | 'gold' | 'bronze';
} | null {
  if (rank === 1) {
    return {
      label: '1st place — Diamond',
      medalClass:
        'bg-gradient-to-br from-[#F0F9FF] via-[#7DD3FC] to-[#0284C7] text-[#082F49] shadow-[0_6px_18px_-2px_rgba(56,189,248,0.75)]',
      ringClass: 'ring-[#38BDF8] bg-[#E0F2FE] dark:bg-[#082F49]',
      podiumRingClass:
        'border-[#38BDF8]/65 shadow-[0_18px_40px_-16px_rgba(56,189,248,0.45)] hover:border-[#7DD3FC]',
      icon: 'diamond',
    };
  }
  if (rank === 2) {
    return {
      label: '2nd place — Gold',
      medalClass:
        'bg-gradient-to-br from-[#FEF08A] via-[#F59E0B] to-[#B45309] text-[#451A03] shadow-[0_6px_18px_-2px_rgba(245,158,11,0.7)]',
      ringClass: 'ring-[#F59E0B] bg-[#FEF3C7] dark:bg-[#451A03]',
      podiumRingClass:
        'border-[#F59E0B]/60 shadow-[0_18px_40px_-16px_rgba(245,158,11,0.38)] hover:border-[#FBBF24]',
      icon: 'gold',
    };
  }
  if (rank === 3) {
    return {
      label: '3rd place — Bronze',
      medalClass:
        'bg-gradient-to-br from-[#FED7AA] via-[#CD7F32] to-[#7C2D12] text-white shadow-[0_6px_18px_-2px_rgba(180,83,9,0.62)]',
      ringClass: 'ring-[#CD7F32] bg-[#FFEDD5] dark:bg-[#431407]',
      podiumRingClass:
        'border-[#CD7F32]/55 shadow-[0_16px_36px_-16px_rgba(194,65,12,0.34)] hover:border-[#FB923C]',
      icon: 'bronze',
    };
  }
  return null;
}

export function RankMedalBadge({
  rank,
  size = 'avatar',
}: {
  rank: number;
  size?: 'avatar' | 'pill';
}) {
  const meta = getRankMeta(rank);
  if (!meta) return null;

  const Icon =
    meta.icon === 'diamond' ? Gem : meta.icon === 'gold' ? Award : Medal;

  if (size === 'pill') {
    const tierName =
      rank === 1 ? 'Diamond' : rank === 2 ? 'Gold' : 'Bronze';
    return (
      <span
        aria-label={meta.label}
        title={meta.label}
        className={`inline-flex items-center gap-1.5 px-2.5 h-8 rounded-full text-[12.5px] font-extrabold tabular-nums ${meta.medalClass}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2.4} />
        <span>#{rank}</span>
        <span className="text-[10.5px] font-bold uppercase tracking-wide opacity-90">
          {tierName}
        </span>
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={meta.label}
      title={meta.label}
      className={`inline-flex items-center justify-center w-6 h-6 sm:w-9 sm:h-9 rounded-full ring-[2px] sm:ring-[2.5px] ring-white dark:ring-[#060913] ${meta.medalClass}`}
    >
      <Icon className="w-3 h-3 sm:w-[18px] sm:h-[18px]" strokeWidth={2.4} />
    </span>
  );
}

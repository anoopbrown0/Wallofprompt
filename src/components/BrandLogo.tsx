interface BrandLogoProps {
  compact?: boolean;
  showWordmark?: boolean;
  className?: string;
}

export function BrandMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 24"
      fill="none"
      aria-hidden="true"
      className={`${className} shrink-0`}
    >
      <path
        d="M9.5 5L3.5 12L9.5 19"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26.5 5L32.5 12L26.5 19"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 5.2C18.5 9.2 20.6 11.4 24.5 12C20.6 12.6 18.5 14.8 18 18.8C17.5 14.8 15.4 12.6 11.5 12C15.4 11.4 17.5 9.2 18 5.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function BrandLogo({
  compact = false,
  showWordmark = true,
  className = '',
}: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center ${compact ? 'gap-2' : 'gap-1.5 sm:gap-2'} ${className}`}>
      <BrandMark className={compact ? 'w-6 h-4 text-current' : 'w-6 h-4 sm:w-8 sm:h-5 text-current'} />
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-[-0.025em] leading-none whitespace-nowrap ${
            compact ? 'text-[14.5px]' : 'text-[14.5px] sm:text-[18px]'
          }`}
        >
          Wall of Prompt
        </span>
      )}
    </span>
  );
}

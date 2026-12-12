// Small stroke icons from the design mockups. All are decorative: the button
// or link around them carries the accessible name.

const svg = (size: number, strokeWidth: number) => ({
  "aria-hidden": true,
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const PlusIcon = () => (
  <svg {...svg(22, 2.5)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const SearchIcon = () => (
  <svg {...svg(18, 2)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const ShuffleIcon = () => (
  <svg {...svg(19, 2)}>
    <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" />
    <path d="m18 2 4 4-4 4" />
    <path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" />
    <path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" />
    <path d="m18 14 4 4-4 4" />
  </svg>
);

export const ChevronRightIcon = () => (
  <svg {...svg(18, 2)} className="flex-none text-subtle">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export const ChevronDownIcon = () => (
  <svg {...svg(14, 2.5)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const SortIcon = () => (
  <svg {...svg(16, 2)}>
    <path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" />
  </svg>
);

export const ChevronLeftIcon = () => (
  <svg {...svg(22, 2)}>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

export const CheckIcon = ({ size = 20 }: { size?: number }) => (
  <svg {...svg(size, 2.5)}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const WatchingIcon = ({ size = 14 }: { size?: number }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M7 4.5v15l13-7.5z" />
  </svg>
);

/** Back to To watch. */
export const StopIcon = () => (
  <svg {...svg(18, 2.2)}>
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h11a5 5 0 0 1 0 10h-3" />
  </svg>
);

export const CalendarIcon = () => (
  <svg {...svg(15, 2)}>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);

export const TvIcon = () => (
  <svg {...svg(15, 2)}>
    <rect x="3" y="5" width="18" height="12" rx="2" />
    <path d="M8 21h8" />
  </svg>
);

export const SpinnerIcon = () => (
  <svg {...svg(14, 2.5)} className="animate-spin motion-reduce:animate-none">
    <path d="M12 3a9 9 0 1 0 9 9" />
  </svg>
);

export const LockIcon = () => (
  <svg {...svg(16, 2)}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

export const WarningIcon = () => (
  <svg {...svg(18, 2)} className="flex-none">
    <path d="M12 3.5 2.5 20h19z" />
    <path d="M12 10v4.5M12 17.5v.01" />
  </svg>
);

export const PlayIcon = () => (
  <svg aria-hidden="true" width={24} height={24} viewBox="0 0 24 24" fill="#fff">
    <path d="M8 5v14l11-7z" />
  </svg>
);

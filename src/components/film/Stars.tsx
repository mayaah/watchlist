const STAR = "M12 2.6l2.84 5.76 6.36.92-4.6 4.49 1.09 6.33L12 17.1l-5.69 2.99 1.09-6.33-4.6-4.49 6.36-.92z";

/** One star: empty, half or full, depending on how far `value` reaches into it. */
export function Star({ index, value, size }: { index: number; value: number; size: number }) {
  const filled = Math.min(Math.max(value - index, 0), 1);
  const svg = { width: size, height: size, viewBox: "0 0 24 24", strokeWidth: 1.8, strokeLinejoin: "round" as const };
  return (
    <span aria-hidden="true" className="relative block flex-none" style={{ width: size, height: size }}>
      <svg {...svg} fill="none" className="absolute inset-0 stroke-outline">
        <path d={STAR} />
      </svg>
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${filled * 100}%` }}>
        <svg {...svg} className="max-w-none fill-ink stroke-ink">
          <path d={STAR} />
        </svg>
      </span>
    </span>
  );
}

interface StarsProps {
  value: number;
  size: number;
  gap: number;
  /** Put in front of the description, e.g. "Sam". */
  who: string;
}

/** A read-only rating. */
export default function Stars({ value, size, gap, who }: StarsProps) {
  return (
    <span role="img" aria-label={`${who}: ${value} out of 5 stars`} className="flex" style={{ gap }}>
      {[0, 1, 2, 3, 4].map((index) => (
        <Star key={index} index={index} value={value} size={size} />
      ))}
    </span>
  );
}

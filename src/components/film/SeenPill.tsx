interface SeenPillProps {
  who: "Sam" | "Maya";
  on: boolean;
  onToggle: () => void;
  disabled?: boolean;
  /** The full-width version on the Add/Edit form. */
  large?: boolean;
}

const colours = {
  Sam: "border-sam-line bg-sam-bg text-sam-fg",
  Maya: "border-maya-line bg-maya-bg text-maya-fg",
};

/** A Sam/Maya "has seen it" toggle. */
export default function SeenPill({ who, on, onToggle, disabled, large = false }: SeenPillProps) {
  const size = large ? "h-12 rounded-xl text-[15px]" : "h-9 rounded-full px-3 text-[13px]";
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      disabled={disabled}
      className={`cursor-pointer border font-semibold disabled:opacity-60 ${size} ${
        on ? colours[who] : "border-line bg-surface text-muted"
      }`}
    >
      {who}
      {large && on && <span aria-hidden="true"> ✓</span>}
    </button>
  );
}

interface SeenPillProps {
  who: "Sam" | "Maya";
  on: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

const colours = {
  Sam: "border-sam-line bg-sam-bg text-sam-fg",
  Maya: "border-maya-line bg-maya-bg text-maya-fg",
};

/** A small Sam/Maya "has seen it" toggle. */
export default function SeenPill({ who, on, onToggle, disabled }: SeenPillProps) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      disabled={disabled}
      className={`h-9 cursor-pointer rounded-full border px-3 text-[13px] font-semibold disabled:opacity-60 ${
        on ? colours[who] : "border-line bg-surface text-muted"
      }`}
    >
      {who}
    </button>
  );
}

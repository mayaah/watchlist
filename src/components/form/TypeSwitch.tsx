import type { MediaType } from "../../types";

const OPTIONS: { type: MediaType; label: string }[] = [
  { type: "movie", label: "Film" },
  { type: "tv", label: "TV" },
];

/** Film/TV segmented control (native radio buttons underneath). */
export default function TypeSwitch({ value, onChange }: { value: MediaType; onChange: (type: MediaType) => void }) {
  return (
    <div role="radiogroup" aria-label="Type" className="grid grid-cols-2 gap-1 rounded-[14px] bg-track p-1">
      {OPTIONS.map(({ type, label }) => (
        <label
          key={type}
          className="flex h-10 cursor-pointer items-center justify-center rounded-[10px] text-[15px] font-bold has-checked:bg-surface has-checked:shadow-[0_1px_3px_rgba(20,20,20,0.12)] has-focus-visible:outline-2 has-focus-visible:outline-ink"
        >
          <input
            type="radio"
            name="type"
            value={type}
            checked={value === type}
            onChange={() => onChange(type)}
            className="sr-only"
          />
          {label}
        </label>
      ))}
    </div>
  );
}

import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import type { ListFilter } from "../../utils/listFilters";

interface FilterChipsProps {
  value: ListFilter | null;
  onChange: (filter: ListFilter | null) => void;
  /** Genres to offer in the Genre menu, already sorted. */
  genres: { id: number; name: string }[];
}

const SIMPLE: { kind: Exclude<ListFilter["kind"], "genre">; label: string }[] = [
  { kind: "underTwoHours", label: "Under 2 hours" },
  { kind: "newToBoth", label: "New to both" },
  { kind: "samNotSeen", label: "Sam hasn't seen" },
  { kind: "mayaNotSeen", label: "Maya hasn't seen" },
];

const chip = (on: boolean) =>
  `flex h-9 flex-none items-center rounded-lg border px-3.5 text-sm font-medium whitespace-nowrap ${
    on ? "border-ink bg-ink text-paper" : "border-line bg-surface text-ink"
  }`;

/** Single-select filter chips; tapping the active chip clears it. */
export default function FilterChips({ value, onChange, genres }: FilterChipsProps) {
  const activeGenre = value?.kind === "genre" ? genres.find((g) => g.id === value.genreId) : undefined;

  return (
    <div className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
      {SIMPLE.map(({ kind, label }) => {
        const on = value?.kind === kind;
        return (
          <button key={kind} type="button" aria-pressed={on} onClick={() => onChange(on ? null : { kind })} className={chip(on)}>
            {label}
          </button>
        );
      })}

      {value?.kind === "genre" ? (
        <button type="button" aria-pressed="true" onClick={() => onChange(null)} className={chip(true)}>
          {activeGenre?.name ?? "Genre"} ▾
        </button>
      ) : (
        <Menu>
          <MenuButton className={chip(false)}>Genre ▾</MenuButton>
          <MenuItems
            anchor={{ to: "bottom end", gap: 6, padding: 12 }}
            className="z-20 max-h-72 min-w-44 overflow-y-auto rounded-xl border border-line bg-surface py-1 font-ui text-ink shadow-[0_4px_16px_rgba(20,20,20,0.12)] outline-none"
          >
            {genres.length === 0 && <div className="px-4 py-3 text-sm text-muted">No genres</div>}
            {genres.map((genre) => (
              <MenuItem key={genre.id}>
                <button
                  type="button"
                  onClick={() => onChange({ kind: "genre", genreId: genre.id })}
                  className="flex h-11 w-full items-center px-4 text-left text-[15px] data-focus:bg-paper"
                >
                  {genre.name}
                </button>
              </MenuItem>
            ))}
          </MenuItems>
        </Menu>
      )}
    </div>
  );
}

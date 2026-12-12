import type { ReactNode } from "react";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import type { ListFilter } from "../../utils/listFilters";
import { popup, popupItem, popupMessage } from "../ui/popupStyles";
import { chip } from "./chipStyles";

interface FilterChipsProps {
  value: ListFilter | null;
  onChange: (filter: ListFilter | null) => void;
  /** Genres to offer in the Genre menu, already sorted. */
  genres: { id: number; name: string }[];
  /** Chips to put first. */
  children?: ReactNode;
}

const SIMPLE: { kind: Exclude<ListFilter["kind"], "genre" | "onOurServices">; label: string }[] = [
  { kind: "underTwoHours", label: "Under 2 hours" },
  { kind: "newToBoth", label: "New to both" },
  { kind: "samNotSeen", label: "Sam hasn't seen" },
  { kind: "mayaNotSeen", label: "Maya hasn't seen" },
];

/** Single-select filter chips; tapping the active chip clears it. */
export default function FilterChips({ value, onChange, genres, children }: FilterChipsProps) {
  const activeGenre = value?.kind === "genre" ? genres.find((g) => g.id === value.genreId) : undefined;

  return (
    <div className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
      {children}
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
            className={`z-20 min-w-44 ${popup}`}
          >
            {genres.length === 0 && <div className={popupMessage}>No genres</div>}
            {genres.map((genre) => (
              <MenuItem key={genre.id}>
                <button
                  type="button"
                  onClick={() => onChange({ kind: "genre", genreId: genre.id })}
                  className={popupItem}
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

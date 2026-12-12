import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { useGenreNames } from "../../hooks/useGenreNames";
import type { MediaType } from "../../types";
import { popup, popupItem, popupMessage } from "../ui/popupStyles";

interface GenreChipsProps {
  /** Which TMDB genre list to offer (movie and TV genres use different IDs). */
  type: MediaType;
  value: number[];
  onChange: (genreIds: number[]) => void;
}

/** The chosen genres as removable chips, and a menu to add more. */
export default function GenreChips({ type, value, onChange }: GenreChipsProps) {
  const names = useGenreNames(type);
  const available = Object.entries(names)
    .map(([id, name]) => ({ id: Number(id), name }))
    .filter(({ id }) => !value.includes(id))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {value
        .filter((id) => names[id])
        .map((id) => (
          <span key={id} className="flex h-8 items-center gap-1 rounded-full bg-ink pr-1.5 pl-3 text-sm font-medium text-paper">
            {names[id]}
            <button
              type="button"
              aria-label={`Remove ${names[id]}`}
              onClick={() => onChange(value.filter((other) => other !== id))}
              className="flex size-6 cursor-pointer items-center justify-center rounded-full"
            >
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </span>
        ))}
      <Menu>
        <MenuButton className="h-8 cursor-pointer rounded-full border border-dashed border-[#a8a8a0] px-3 text-sm text-muted">
          + Add genre
        </MenuButton>
        <MenuItems anchor={{ to: "bottom start", gap: 6, padding: 12 }} className={`z-20 min-w-44 ${popup}`}>
          {available.length === 0 && <div className={popupMessage}>No more genres</div>}
          {available.map((genre) => (
            <MenuItem key={genre.id}>
              <button type="button" onClick={() => onChange([...value, genre.id])} className={popupItem}>
                {genre.name}
              </button>
            </MenuItem>
          ))}
        </MenuItems>
      </Menu>
    </div>
  );
}

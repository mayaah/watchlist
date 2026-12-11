import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import { useEffect, useMemo, useState } from "react";
import { getGenres, type TmdbGenre } from "../../services/tmdb";
import type { MediaType } from "../../types";
import { combobox } from "./comboboxStyles";

interface GenrePickerProps {
  /** Which TMDB genre list to offer (movie and TV genres use different IDs). */
  type: MediaType;
  value: number[];
  onChange: (genreIds: number[]) => void;
  id?: string;
}

/** Pick any number of genres; shows the chosen ones as "Mystery, Drama". */
export default function GenrePicker({ type, value, onChange, id }: GenrePickerProps) {
  const [genres, setGenres] = useState<TmdbGenre[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let stale = false;
    getGenres(type)
      .then((list) => !stale && setGenres(list))
      .catch(console.error);
    return () => {
      stale = true;
    };
  }, [type]);

  const names = useMemo(
    () => Object.fromEntries(genres.map((g) => [g.id, g.name])) as Record<number, string>,
    [genres],
  );
  const filtered = query
    ? genres.filter((g) => g.name.toLowerCase().includes(query.toLowerCase()))
    : genres;

  return (
    <Combobox multiple immediate value={value} onChange={onChange} onClose={() => setQuery("")}>
      <div className={combobox.root}>
        <ComboboxInput
          id={id}
          className={combobox.input}
          placeholder="Search for genres"
          displayValue={(ids: number[]) => ids.map((genreId) => names[genreId]).filter(Boolean).join(", ")}
          onChange={(event) => setQuery(event.target.value)}
          // Select the shown value on focus, so typing starts a new search
          // instead of appending to e.g. "English".
          onFocus={(event) => event.target.select()}
          autoComplete="off"
        />
        <ComboboxOptions className={combobox.options}>
          {filtered.map((genre) => (
            <ComboboxOption key={genre.id} value={genre.id} className={combobox.option}>
              {genre.name}
              <span className={combobox.check} aria-hidden="true">✓</span>
            </ComboboxOption>
          ))}
          {filtered.length === 0 && <div className={combobox.message}>No matching genres</div>}
        </ComboboxOptions>
      </div>
    </Combobox>
  );
}

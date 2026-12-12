import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import { useEffect, useState } from "react";
import { searchTitles, type TmdbSearchResult } from "../../services/tmdb";
import type { MediaType } from "../../types";
import { SearchIcon } from "../list/icons";
import { popup, popupItem, popupMessage } from "../ui/popupStyles";

const label = (result: TmdbSearchResult | null) =>
  result ? (result.year ? `${result.title} (${result.year})` : result.title) : "";

interface TitleSearchProps {
  type: MediaType;
  onSelect: (result: TmdbSearchResult) => void;
}

/**
 * Search TMDB as you type and pick a film or TV show.
 * Give it `key={type}` so switching Film/TV starts a fresh search.
 */
export default function TitleSearch({ type, onSelect }: TitleSearchProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<TmdbSearchResult | null>(null);
  const [results, setResults] = useState<TmdbSearchResult[]>([]);
  const [status, setStatus] = useState<"idle" | "searching" | "done" | "error">("idle");

  useEffect(() => {
    const q = query.trim();
    if (!q) return;
    let stale = false;
    // Wait for a pause in typing, and ignore responses for older queries.
    const timer = setTimeout(() => {
      setStatus("searching");
      searchTitles(type, q)
        .then((found) => {
          if (stale) return;
          setResults(found);
          setStatus("done");
        })
        .catch((error) => {
          if (stale) return;
          console.error(error);
          setStatus("error");
        });
    }, 250);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [type, query]);

  const onQueryChange = (value: string) => {
    setQuery(value);
    if (!value.trim()) {
      setResults([]);
      setStatus("idle");
    }
  };

  const hint = type === "movie" ? "Search for a film" : "Search for a TV show";

  return (
    <Combobox
      value={selected}
      onChange={(result: TmdbSearchResult | null) => {
        setSelected(result);
        if (result) onSelect(result);
      }}
      onClose={() => setQuery("")}
      by="id"
    >
      <div className="relative">
        <label className="flex h-[50px] items-center gap-2.5 rounded-xl border-2 border-ink bg-surface px-3.5 text-muted">
          <SearchIcon />
          <ComboboxInput
            className="min-w-0 flex-1 border-0 bg-transparent text-base text-ink outline-none placeholder:text-muted dark:placeholder:text-placeholder"
            placeholder={hint}
            aria-label={hint}
            displayValue={label}
            onChange={(event) => onQueryChange(event.target.value)}
            onFocus={(event) => event.target.select()}
            autoComplete="off"
          />
        </label>
        {query.trim() !== "" && (
          <ComboboxOptions className={`absolute inset-x-0 top-full z-20 mt-1.5 ${popup}`} static>
            {results.map((result) => (
              <ComboboxOption key={result.id} value={result} className={popupItem}>
                {label(result)}
              </ComboboxOption>
            ))}
            {results.length === 0 && (
              <div className={popupMessage}>
                {status === "error"
                  ? "Search failed. Check your connection and try again."
                  : status === "done"
                    ? "No results"
                    : "Searching…"}
              </div>
            )}
          </ComboboxOptions>
        )}
      </div>
    </Combobox>
  );
}

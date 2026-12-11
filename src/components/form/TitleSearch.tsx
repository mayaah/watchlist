import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import { useEffect, useState } from "react";
import { searchTitles, type TmdbSearchResult } from "../../services/tmdb";
import type { MediaType } from "../../types";
import { combobox } from "./comboboxStyles";

const label = (result: TmdbSearchResult | null) =>
  result ? (result.year ? `${result.title} (${result.year})` : result.title) : "";

interface TitleSearchProps {
  type: MediaType;
  onSelect: (result: TmdbSearchResult) => void;
}

/**
 * Search TMDB as you type and pick a movie or TV show.
 * Give it `key={type}` so switching Movie/TV starts a fresh search.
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
      <div className={combobox.root}>
        <ComboboxInput
          className={combobox.input}
          placeholder={type === "movie" ? "Search for a movie" : "Search for a TV show"}
          aria-label={type === "movie" ? "Search TMDB for a movie" : "Search TMDB for a TV show"}
          displayValue={label}
          onChange={(event) => onQueryChange(event.target.value)}
          autoComplete="off"
        />
        {query.trim() !== "" && (
          <ComboboxOptions className={combobox.options} static>
            {results.map((result) => (
              <ComboboxOption key={result.id} value={result} className={combobox.option}>
                {label(result)}
              </ComboboxOption>
            ))}
            {results.length === 0 && (
              <div className={combobox.message}>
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

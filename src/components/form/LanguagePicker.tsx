import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import { useEffect, useMemo, useState } from "react";
import { getLanguages, type TmdbLanguage } from "../../services/tmdb";
import { combobox } from "./comboboxStyles";

interface LanguagePickerProps {
  /** ISO 639-1 code, e.g. "en". */
  value: string | undefined;
  onChange: (code: string) => void;
  id?: string;
}

/** Pick the original language from TMDB's list (alphabetical). */
export default function LanguagePicker({ value, onChange, id }: LanguagePickerProps) {
  const [languages, setLanguages] = useState<TmdbLanguage[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let stale = false;
    getLanguages()
      .then((list) => {
        if (stale) return;
        setLanguages([...list].sort((a, b) => a.english_name.localeCompare(b.english_name)));
      })
      .catch(console.error);
    return () => {
      stale = true;
    };
  }, []);

  const names = useMemo(
    () => Object.fromEntries(languages.map((l) => [l.iso_639_1, l.english_name])) as Record<string, string>,
    [languages],
  );
  const filtered = query
    ? languages.filter((l) => l.english_name.toLowerCase().includes(query.toLowerCase()))
    : languages;

  return (
    <Combobox
      immediate
      value={value ?? null}
      onChange={(code: string | null) => code && onChange(code)}
      onClose={() => setQuery("")}
    >
      <div className={combobox.root}>
        <ComboboxInput
          id={id}
          className={combobox.input}
          placeholder="Search for languages"
          displayValue={(code: string | null) => (code ? (names[code] ?? code) : "")}
          onChange={(event) => setQuery(event.target.value)}
          // Select the shown value on focus, so typing starts a new search
          // instead of appending to e.g. "English".
          onFocus={(event) => event.target.select()}
          autoComplete="off"
        />
        <ComboboxOptions className={combobox.options}>
          {filtered.map((language) => (
            <ComboboxOption key={language.iso_639_1} value={language.iso_639_1} className={combobox.option}>
              {language.english_name}
              <span className={combobox.check} aria-hidden="true">✓</span>
            </ComboboxOption>
          ))}
          {filtered.length === 0 && <div className={combobox.message}>No matching languages</div>}
        </ComboboxOptions>
      </div>
    </Combobox>
  );
}

import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import { useEffect, useMemo, useState } from "react";
import { getLanguages, type TmdbLanguage } from "../../services/tmdb";
import { fieldClass } from "../ui/fieldStyles";
import { popup, popupItem, popupMessage } from "../ui/popupStyles";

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
      <div className="relative">
        <ComboboxInput
          id={id}
          className={`${fieldClass} h-[46px]`}
          placeholder="Search languages"
          displayValue={(code: string | null) => (code ? (names[code] ?? code) : "")}
          onChange={(event) => setQuery(event.target.value)}
          // Select the shown value on focus, so typing starts a new search
          // instead of appending to e.g. "English".
          onFocus={(event) => event.target.select()}
          autoComplete="off"
        />
        <ComboboxOptions className={`absolute inset-x-0 top-full z-20 mt-1.5 ${popup}`}>
          {filtered.map((language) => (
            <ComboboxOption key={language.iso_639_1} value={language.iso_639_1} className={popupItem}>
              {language.english_name}
              <span className="invisible group-data-selected:visible" aria-hidden="true">✓</span>
            </ComboboxOption>
          ))}
          {filtered.length === 0 && <div className={popupMessage}>No matching languages</div>}
        </ComboboxOptions>
      </div>
    </Combobox>
  );
}

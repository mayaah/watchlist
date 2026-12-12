import { useEffect, useState } from "react";
import { getLanguageNames } from "../services/tmdb";

/** ISO 639-1 code → English language name (cached after the first load). */
export function useLanguageNames(): Record<string, string> {
  const [names, setNames] = useState<Record<string, string>>({});

  useEffect(() => {
    let stale = false;
    getLanguageNames()
      .then((loaded) => !stale && setNames(loaded))
      .catch(console.error);
    return () => {
      stale = true;
    };
  }, []);

  return names;
}

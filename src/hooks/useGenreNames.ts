import { useEffect, useState } from "react";
import { getGenreNames } from "../services/tmdb";
import type { MediaType } from "../types";

/** TMDB genre ID → name for one type (cached after the first load). */
export function useGenreNames(type: MediaType): Record<number, string> {
  const [names, setNames] = useState<{ type: MediaType; names: Record<number, string> }>({ type, names: {} });

  useEffect(() => {
    let stale = false;
    getGenreNames(type)
      .then((loaded) => !stale && setNames({ type, names: loaded }))
      .catch(console.error);
    return () => {
      stale = true;
    };
  }, [type]);

  return names.type === type ? names.names : {};
}

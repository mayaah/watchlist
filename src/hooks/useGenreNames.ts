import { useEffect, useState } from "react";
import { getGenreNames } from "../services/tmdb";
import type { ListView } from "../types";

// Films and TV have their own genres; the ones in both have the same ID and name.
const load = async (view: ListView) =>
  view === "all" ? { ...(await getGenreNames("movie")), ...(await getGenreNames("tv")) } : getGenreNames(view);

/** TMDB genre ID → name for films, TV or both (cached after the first load). */
export function useGenreNames(view: ListView): Record<number, string> {
  const [loaded, setLoaded] = useState<{ view: ListView; names: Record<number, string> }>({ view, names: {} });

  useEffect(() => {
    let stale = false;
    load(view)
      .then((names) => !stale && setLoaded({ view, names }))
      .catch(console.error);
    return () => {
      stale = true;
    };
  }, [view]);

  return loaded.view === view ? loaded.names : {};
}

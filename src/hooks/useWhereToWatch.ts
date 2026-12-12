import { useEffect, useState } from "react";
import { findTitleId, getWhereToWatch, type WhereToWatch } from "../services/tmdb";
import type { Movie } from "../types";

/** "loading", or null when it can't be looked up (no match on TMDB, or offline). */
export function useWhereToWatch({ type, title, year, tmdbId }: Movie): WhereToWatch | "loading" | null {
  const key = [type, title, year, tmdbId].join("|");
  const [state, setState] = useState<{ key: string; result: WhereToWatch | null }>();

  useEffect(() => {
    let stale = false;
    const load = async () => {
      // Titles from before IDs were saved are looked up by title and year.
      const id = tmdbId ?? (await findTitleId(type, title, year));
      return id === undefined ? null : getWhereToWatch(type, id);
    };
    load()
      .catch((e) => {
        console.error(e);
        return null;
      })
      .then((result) => !stale && setState({ key, result }));
    return () => {
      stale = true;
    };
  }, [key, type, title, year, tmdbId]);

  return state?.key === key ? state.result : "loading";
}

import { useEffect, useState } from "react";
import { subscribeOne } from "../services/movies";
import type { Movie } from "../types";

interface UseMovieResult {
  /** null when there's no title with this key. */
  movie: Movie | null;
  loading: boolean;
  error: Error | null;
}

/** One title, kept live in sync with Firebase. */
export function useMovie(key: string | undefined): UseMovieResult {
  const [state, setState] = useState<UseMovieResult & { key?: string }>({
    movie: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!key) return;
    return subscribeOne(
      key,
      (movie) => setState({ key, movie, loading: false, error: null }),
      (error) => setState({ key, movie: null, loading: false, error }),
    );
  }, [key]);

  // Until the first update for a new key arrives, report loading rather than
  // the previous title's data.
  if (!key) return { movie: null, loading: false, error: null };
  if (state.key !== key) return { movie: null, loading: true, error: null };
  return state;
}

import { useEffect, useState } from "react";
import { subscribeAll } from "../services/movies";
import type { Movie } from "../types";

interface UseMoviesResult {
  movies: Movie[];
  loading: boolean;
  error: Error | null;
}

/** Every title on the watchlist, kept live in sync with Firebase. */
export function useMovies(): UseMoviesResult {
  const [state, setState] = useState<UseMoviesResult>({
    movies: [],
    loading: true,
    error: null,
  });

  useEffect(
    () =>
      subscribeAll(
        (movies) => setState({ movies, loading: false, error: null }),
        (error) => setState((s) => ({ ...s, loading: false, error })),
      ),
    [],
  );

  return state;
}

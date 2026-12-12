import { useState } from "react";
import { type MovieUpdate, updateMovie } from "../services/movies";
import type { Movie } from "../types";

export interface ToastMessage {
  text: string;
  undo?: () => void;
}

/**
 * Moves titles between To watch, Watching and Watched from a list, with a
 * message to show (and Undo) after each move.
 */
export function useMoves() {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const save = (movie: Movie, changes: MovieUpdate) => {
    updateMovie(movie.key, changes).catch((e) => {
      console.error(e);
      setToast({ text: "Couldn't save. Try again." });
    });
  };

  const move = (movie: Movie, changes: MovieUpdate, text: string) => {
    const before: MovieUpdate = {
      watchingSince: movie.watchingSince ?? null,
      watchedDate: movie.watchedDate ?? null,
    };
    // Firebase updates the list right away, so don't wait for it to be saved.
    setToast({
      text,
      undo: () => {
        setToast(null);
        save(movie, before);
      },
    });
    save(movie, changes);
  };

  return {
    toast,
    closeToast: () => setToast(null),
    startWatching: (movie: Movie) => move(movie, { watchingSince: Date.now() }, "Moved to Watching"),
    stopWatching: (movie: Movie) => move(movie, { watchingSince: null }, "Moved back to To watch"),
    /** Keeps the start date, so undoing puts it back under Watching. */
    markWatched: (movie: Movie) => move(movie, { watchedDate: Date.now() }, `${movie.title} marked as watched`),
  };
}

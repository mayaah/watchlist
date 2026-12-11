import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { useMovie } from "../hooks/useMovie";
import { updateMovie } from "../services/movies";
import { getGenreNames, getLanguageNames } from "../services/tmdb";
import type { MediaType } from "../types";
import { formatRuntime, formatWatchedDate } from "../utils/format";
import EditMovie from "./EditMovie";
import SeenBadges from "./SeenBadges";

export default function Movie() {
  const { id } = useParams<{ id: string }>();
  const { movie, loading } = useMovie(id);

  // Which title is being edited; switching to another title (e.g. via the
  // random button) leaves edit mode automatically.
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const isEditing = editingKey !== null && editingKey === id;

  const [languageNames, setLanguageNames] = useState<Record<string, string>>({});
  const [genreNames, setGenreNames] = useState<Record<MediaType, Record<number, string>>>({
    movie: {},
    tv: {},
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // Name lookups for the details line; cached after the first visit.
  useEffect(() => {
    getLanguageNames().then(setLanguageNames).catch(console.error);
    for (const type of ["movie", "tv"] as const) {
      getGenreNames(type)
        .then((names) => setGenreNames((current) => ({ ...current, [type]: names })))
        .catch(console.error);
    }
  }, []);

  if (!loading && !movie) {
    return <div className="mt-4 mb-4">This title isn't on the watchlist (anymore).</div>;
  }
  if (!movie) return null; // still loading

  const markWatched = () => {
    // The live subscription picks up the change; no local state to update.
    updateMovie(movie.key, { watchedDate: Date.now() }).catch(console.error);
  };

  // Each part is optional; missing ones are left out instead of showing
  // "undefined" or "0h 0 m".
  const genres = (movie.genres ?? [])
    .map((genreId) => genreNames[movie.type][genreId])
    .filter(Boolean)
    .join(", ");
  const details = [
    movie.year ? `${movie.title} (${movie.year})` : movie.title,
    genres,
    formatRuntime(movie.runtime),
    movie.language ? languageNames[movie.language] : undefined,
  ].filter(Boolean);

  return (
    <div style={{ marginBottom: "75px" }}>
      {isEditing ? (
        <div className="edit-form">
          <EditMovie movie={movie} isNew={false} />
        </div>
      ) : (
        <>
          <div className="mb-4 mt-4" style={{ display: "flex", justifyContent: "end" }}>
            <button className="badge badge-primary mr-2" onClick={() => setEditingKey(movie.key)}>
              Edit
            </button>
            {movie.watchedDate === undefined ? (
              <button className="badge badge-primary mr-2" onClick={markWatched}>
                Mark as Watched
              </button>
            ) : (
              <div>Date Watched: {formatWatchedDate(movie.watchedDate)}</div>
            )}
          </div>
          <div className="movie-container">
            {movie.fullPosterUrl && (
              <img className="img-fluid mb-4" src={movie.fullPosterUrl} alt={`${movie.title} poster`} />
            )}
            <SeenBadges movie={movie} />
            <h5 className="mb-4">{details.join(" • ")}</h5>
            {movie.description && <div className="mb-4">{movie.description}</div>}
            {movie.notes && <div className="mb-4">Notes: {movie.notes}</div>}
            {movie.trailerUrl && (
              <div className="video-wrapper">
                <iframe
                  width="560"
                  height="349"
                  src={movie.trailerUrl}
                  title={`${movie.title} trailer`}
                  allowFullScreen
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

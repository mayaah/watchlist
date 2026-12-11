import { useMemo, useState } from "react";
import { useGenreNames } from "../hooks/useGenreNames";
import { useMediaType } from "../hooks/useMediaType";
import { useMovies } from "../hooks/useMovies";
import { matchesSearch, toWatchOf, watchedOf } from "../utils/listFilters";
import FilmRow from "./list/FilmRow";
import ListLayout from "./list/ListLayout";
import SearchField from "./list/SearchField";

/**
 * The Watched list (`/watched`). Placeholder for R1, newest first; R2 adds
 * the month groups, dates, sort toggle and summary.
 */
export default function Watched() {
  const { movies } = useMovies();
  const [type, setType] = useMediaType();
  const genreNames = useGenreNames(type);
  const [query, setQuery] = useState("");

  const watched = useMemo(
    () => watchedOf(movies, type).sort((a, b) => (b.watchedDate ?? 0) - (a.watchedDate ?? 0)),
    [movies, type],
  );

  return (
    <ListLayout
      tab="watched"
      type={type}
      onTypeChange={setType}
      counts={{ toWatch: toWatchOf(movies, type).length, watched: watched.length }}
      controls={<SearchField label="Search watched" value={query} onChange={setQuery} />}
    >
      {watched
        .filter((movie) => matchesSearch(movie, query))
        .map((movie) => (
          <FilmRow key={movie.key} movie={movie} genreNames={genreNames} />
        ))}
    </ListLayout>
  );
}

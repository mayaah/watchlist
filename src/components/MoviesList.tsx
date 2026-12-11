import { useMemo, useState } from "react";
import { useMovies } from "../hooks/useMovies";
import { groupMovies } from "../utils/groupMovies";
import MovieTile from "./MovieTile";

export default function MoviesList() {
  const { movies } = useMovies();
  const [underTwoHours, setUnderTwoHours] = useState(false);

  const groups = useMemo(
    () => groupMovies(movies, { underTwoHours }),
    [movies, underTwoHours],
  );

  return (
    <div style={{ marginBottom: "75px" }}>
      <div className="form-check form-switch">
        <input
          className="form-check-input"
          type="checkbox"
          id="filterLessThanTwoHours"
          checked={underTwoHours}
          onChange={(event) => setUnderTwoHours(event.target.checked)}
        />
        <label className="form-check-label" htmlFor="filterLessThanTwoHours">
          Less Than Two Hours
        </label>
      </div>

      <MovieTile headerTitle="MOVIES" movies={groups.movies} />
      <MovieTile headerTitle="TV" movies={groups.tvShows} />
      <MovieTile headerTitle="WATCHED" movies={groups.watched} />
    </div>
  );
}

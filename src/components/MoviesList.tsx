import { useMemo, useState } from "react";
import { useMovies } from "../hooks/useMovies";
import { groupMovies } from "../utils/groupMovies";
import MovieTile from "./MovieTile";
import Toggle from "./ui/Toggle";

export default function MoviesList() {
  const { movies } = useMovies();
  const [underTwoHours, setUnderTwoHours] = useState(false);

  const groups = useMemo(
    () => groupMovies(movies, { underTwoHours }),
    [movies, underTwoHours],
  );

  return (
    <div className="mb-[75px]">
      <Toggle
        className="mb-0.5 min-h-6"
        checked={underTwoHours}
        onChange={setUnderTwoHours}
        label="Less Than Two Hours"
      />

      <MovieTile headerTitle="MOVIES" movies={groups.movies} />
      <MovieTile headerTitle="TV" movies={groups.tvShows} />
      <MovieTile headerTitle="WATCHED" movies={groups.watched} />
    </div>
  );
}

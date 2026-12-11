import { Link } from "react-router";
import type { Movie } from "../types";
import SeenBadges from "./SeenBadges";

interface MovieTileProps {
  headerTitle: string;
  movies: Movie[];
}

/** One titled section of posters on the list page (hidden when empty). */
export default function MovieTile({ headerTitle, movies }: MovieTileProps) {
  if (movies.length === 0) return null;

  return (
    <div className="mx-auto mb-10 w-full max-w-[700px] px-3">
      <h4>{headerTitle}</h4>
      <div className="grid grid-cols-3 gap-6">
        {movies.map((movie) => (
          <div key={movie.key}>
            <Link to={`/movie/${movie.key}`}>
              {movie.fullPosterUrl ? (
                <img
                  className="mx-auto block h-auto w-[200px] max-w-full"
                  src={movie.fullPosterUrl}
                  alt={movie.title}
                />
              ) : (
                <div className="mx-auto flex aspect-[2/3] w-[200px] max-w-full items-center justify-center border border-white/60 bg-white/[0.08] p-3 text-center font-semibold break-words text-white">
                  <span>{movie.title || "Untitled"}</span>
                </div>
              )}
            </Link>
            <SeenBadges movie={movie} />
          </div>
        ))}
      </div>
    </div>
  );
}

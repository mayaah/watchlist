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
    <div className="container" style={{ maxWidth: "700px", marginBottom: "40px" }}>
      <h4>{headerTitle}</h4>
      <div className="row g-4">
        {movies.map((movie) => (
          <div className="col-sm-4 col-4" key={movie.key}>
            <Link to={`/movie/${movie.key}`}>
              {movie.fullPosterUrl ? (
                <img
                  className="img-fluid"
                  style={{ display: "block", margin: "0 auto", width: "200px" }}
                  src={movie.fullPosterUrl}
                  alt={movie.title}
                />
              ) : (
                <div className="poster-placeholder">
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

import whiteBlueEye from "../assets/white-blue-eye.png";
import whitePinkEye from "../assets/white-pink-eye.png";
import type { Movie } from "../types";

/** The blue (Sam) and pink (Maya) eyes shown under a title they've seen. */
export default function SeenBadges({
  movie,
}: {
  movie: Pick<Movie, "samHasSeen" | "mayaHasSeen">;
}) {
  return (
    <div className="watched-icons">
      {movie.samHasSeen && (
        <img className="img-fluid" src={whiteBlueEye} alt="Sam has seen it" title="Sam has seen it" />
      )}
      {movie.mayaHasSeen && (
        <img className="img-fluid" src={whitePinkEye} alt="Maya has seen it" title="Maya has seen it" />
      )}
    </div>
  );
}

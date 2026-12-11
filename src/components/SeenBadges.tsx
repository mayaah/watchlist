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
    <div className="flex justify-center">
      {movie.samHasSeen && (
        <img className="mx-[5px] h-auto w-[25px] max-w-full" src={whiteBlueEye} alt="Sam has seen it" title="Sam has seen it" />
      )}
      {movie.mayaHasSeen && (
        <img className="mx-[5px] h-auto w-[25px] max-w-full" src={whitePinkEye} alt="Maya has seen it" title="Maya has seen it" />
      )}
    </div>
  );
}

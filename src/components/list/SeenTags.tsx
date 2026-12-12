import type { Movie } from "../../types";
import SeenTag from "../film/SeenTag";

/** "Sam's seen it" / "Maya's seen it", or "New to both". */
export default function SeenTags({ movie }: { movie: Pick<Movie, "samHasSeen" | "mayaHasSeen"> }) {
  return (
    <div className="mt-0.5 flex flex-wrap gap-1.5">
      {movie.samHasSeen && <SeenTag person="sam">Sam's seen it</SeenTag>}
      {movie.mayaHasSeen && <SeenTag person="maya">Maya's seen it</SeenTag>}
      {!movie.samHasSeen && !movie.mayaHasSeen && (
        <span className="flex h-[22px] items-center rounded-full border border-outline px-2 text-xs font-medium text-muted">
          New to both
        </span>
      )}
    </div>
  );
}

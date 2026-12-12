import type { Movie } from "../../types";

const tag = "flex h-[22px] items-center rounded-full px-2 text-xs";

/** "Sam's seen it" / "Maya's seen it", or "New to both". */
export default function SeenTags({ movie }: { movie: Pick<Movie, "samHasSeen" | "mayaHasSeen"> }) {
  return (
    <div className="mt-0.5 flex gap-1.5">
      {movie.samHasSeen && <span className={`${tag} bg-sam-bg font-semibold text-sam-fg`}>Sam's seen it</span>}
      {movie.mayaHasSeen && <span className={`${tag} bg-maya-bg font-semibold text-maya-fg`}>Maya's seen it</span>}
      {!movie.samHasSeen && !movie.mayaHasSeen && (
        <span className={`${tag} border border-outline font-medium text-muted`}>New to both</span>
      )}
    </div>
  );
}

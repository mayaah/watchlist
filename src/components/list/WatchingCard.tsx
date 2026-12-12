import { Link, useLocation } from "react-router";
import type { Movie } from "../../types";
import { formatWatchedDay } from "../../utils/format";
import Poster from "../Poster";
import { CheckIcon } from "./icons";
import { metaLine } from "./metaLine";

interface WatchingCardProps {
  movie: Movie;
  /** Left out for visitors, who don't get the Done button. */
  onDone?: () => void;
}

/** A title under Watching now, at the top of To watch. */
export default function WatchingCard({ movie, onDone }: WatchingCardProps) {
  const { pathname, search } = useLocation();
  const meta = metaLine(movie, {}, false);

  return (
    <li className="flex items-center gap-3 rounded-[14px] border border-line bg-surface p-3">
      <Link
        to={`/movie/${movie.key}`}
        state={{ from: pathname + search }}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-ink"
      >
        <Poster movie={movie} className="h-[72px] w-12" placeholderText="text-[8px] p-1" />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-base leading-[1.2] font-bold">{movie.title}</span>
            <span className="flex-none rounded border border-line px-1 py-px font-mono text-[10px] text-muted">
              {movie.type === "tv" ? "TV" : "FILM"}
            </span>
          </span>
          {meta && <span className="font-mono text-xs text-muted">{meta}</span>}
          {movie.watchingSince !== undefined && (
            <span className="text-xs font-semibold text-watching-fg">Since {formatWatchedDay(movie.watchingSince)}</span>
          )}
        </span>
      </Link>
      {onDone && (
        <button
          type="button"
          aria-label={`Mark ${movie.title} as watched`}
          onClick={onDone}
          className="flex h-11 flex-none cursor-pointer items-center gap-[5px] rounded-xl bg-ink px-3 text-sm font-bold text-paper"
        >
          <CheckIcon size={16} />
          Done
        </button>
      )}
    </li>
  );
}

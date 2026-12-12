import { Link, useLocation } from "react-router";
import type { Movie } from "../../types";
import { formatWatchedDay } from "../../utils/format";
import Poster from "../Poster";
import { CheckIcon } from "./icons";
import { metaLine } from "./metaLine";
import RowActions, { type RowAction } from "./RowActions";
import TypeLabel from "./TypeLabel";

interface WatchingCardProps {
  movie: Movie;
  /** Say whether it's a film or TV, when they are listed together. */
  showType: boolean;
  /** Left out for visitors, who don't get the Done button. */
  onDone?: () => void;
  /** Swipe and long-press shortcuts; also members only. */
  actions?: RowAction[];
}

/** A title under Watching now, at the top of To watch. */
export default function WatchingCard({ movie, showType, onDone, actions }: WatchingCardProps) {
  const { pathname, search } = useLocation();
  const meta = metaLine(movie, {}, false);

  const content = (
    <div className="flex items-center gap-3 p-3">
      <Link
        to={`/movie/${movie.key}`}
        state={{ from: pathname + search }}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-ink"
      >
        <Poster movie={movie} className="h-[72px] w-12" placeholderText="text-[8px] p-1" />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-base leading-[1.2] font-bold">{movie.title}</span>
            {showType && <TypeLabel type={movie.type} />}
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
    </div>
  );

  return (
    // Clipped to the rounded corners while swiping.
    <li className="rounded-[14px] border border-line bg-surface">
      <RowActions title={movie.title} actions={actions} className="rounded-[13px]" rowClassName="rounded-[13px] bg-surface">
        {content}
      </RowActions>
    </li>
  );
}

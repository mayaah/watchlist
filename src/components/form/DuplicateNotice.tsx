import { Link } from "react-router";
import type { Movie } from "../../types";
import { addedAt, addedDay } from "../../utils/addedDate";
import { isWatching } from "../../utils/listFilters";
import { WarningIcon } from "../list/icons";

/** Says that a title is already on the list. Only a warning: it can still be added. */
export default function DuplicateNotice({ movie }: { movie: Movie }) {
  const watched = movie.watchedDate !== undefined;
  const watching = isWatching(movie);
  const time = movie.watchedDate ?? (watching ? movie.watchingSince : addedAt(movie.key));
  const date = time === undefined ? undefined : addedDay(time);
  const list = watched ? "/watched" : "/movies";

  return (
    <div role="status" className="flex items-start gap-2.5 rounded-xl border border-warn-line bg-warn-bg py-3 pr-3 pl-3.5 text-warn-fg">
      <span className="mt-px flex-none">
        <WarningIcon />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-bold">{watched ? `Already watched · ${date?.day}` : watching ? "Already watching" : "Already on To watch"}</span>
        <span className="text-[13px]">
          {date && `${watched ? "Watched" : watching ? "Started" : "Added"} ${date.day} ${date.year}. `}You can still add it again.
        </span>
      </span>
      <Link
        to={`/movie/${movie.key}`}
        state={{ from: movie.type === "tv" ? `${list}?type=tv` : list }}
        aria-label={`View ${movie.title}`}
        className="-my-3 -mr-1.5 flex h-11 flex-none items-center px-1.5 text-sm font-bold underline"
      >
        View
      </Link>
    </div>
  );
}

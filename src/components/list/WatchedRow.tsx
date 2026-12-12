import type { Movie } from "../../types";
import { dayAndWeekday } from "../../utils/watchedGroups";
import Poster from "../Poster";
import { RowLink } from "./FilmRow";
import { metaLine } from "./metaLine";
import RatingsLine from "./RatingsLine";
import TypeLabel from "./TypeLabel";

interface WatchedRowProps {
  movie: Movie;
  /** Mark TV titles, when films and TV are listed together. */
  showType?: boolean;
}

/** A row on the Watched list: poster, title, `year · runtime`, ratings, and the day it was watched. */
export default function WatchedRow({ movie, showType = false }: WatchedRowProps) {
  const meta = metaLine(movie, {}, false);
  const when = movie.watchedDate === undefined ? undefined : dayAndWeekday(movie.watchedDate);
  return (
    <RowLink movie={movie} className="py-2.5">
      <Poster movie={movie} className="h-[72px] w-12" placeholderText="text-[8px] p-1" />
      <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <div className="text-base leading-[1.2] font-bold tracking-[-0.01em]">
          {movie.title} {showType && movie.type === "tv" && <TypeLabel type="tv" />}
        </div>
        {meta && <div className="font-mono text-xs text-muted">{meta}</div>}
        <RatingsLine ratings={movie.ratings ?? {}} />
      </div>
      {when && (
        <div className="flex flex-none flex-col items-end gap-0.5 text-right">
          <span className="text-[22px] leading-none font-bold tracking-[-0.02em]">{when.day}</span>
          <span className="font-mono text-[11px] text-muted">{when.weekday}</span>
        </div>
      )}
    </RowLink>
  );
}

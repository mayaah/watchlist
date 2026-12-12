import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import type { Movie } from "../../types";
import { addedAt, addedDay } from "../../utils/addedDate";
import Poster from "../Poster";
import { ChevronRightIcon } from "./icons";
import { metaLine } from "./metaLine";
import SeenTags from "./SeenTags";
import TypeLabel from "./TypeLabel";

interface FilmRowProps {
  movie: Movie;
  genreNames: Record<number, string>;
  /** Show the date it was added instead of the chevron. */
  showAdded?: boolean;
  /** Mark TV titles, when films and TV are listed together. */
  showType?: boolean;
}

export function RowLink({ movie, children, className = "py-3" }: { movie: Movie; children: ReactNode; className?: string }) {
  const { pathname, search } = useLocation();
  return (
    <Link
      to={`/movie/${movie.key}`}
      state={{ from: pathname + search }} // so "‹ Watchlist" returns to this list
      className={`flex items-center gap-3.5 border-b border-divider outline-offset-2 focus-visible:outline-2 focus-visible:outline-ink ${className}`}
    >
      {children}
    </Link>
  );
}

/** A row on the To watch list. */
export default function FilmRow({ movie, genreNames, showAdded = false, showType = false }: FilmRowProps) {
  const meta = metaLine(movie, genreNames);
  const time = showAdded ? addedAt(movie.key) : undefined;
  const added = time === undefined ? undefined : addedDay(time);
  return (
    <RowLink movie={movie}>
      <Poster movie={movie} className="h-[84px] w-14" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="text-[17px] leading-[1.2] font-bold tracking-[-0.01em]">
          {movie.title} {showType && movie.type === "tv" && <TypeLabel type="tv" />}
        </div>
        {meta && <div className="font-mono text-xs text-muted">{meta}</div>}
        <SeenTags movie={movie} />
      </div>
      {added ? (
        <div className="flex flex-none flex-col items-end gap-0.5">
          <span className="font-mono text-[10px] text-muted">ADDED</span>
          <span className="text-[15px] leading-[1.1] font-bold">{added.day}</span>
          <span className="font-mono text-[11px] text-muted">{added.year}</span>
        </div>
      ) : (
        <ChevronRightIcon />
      )}
    </RowLink>
  );
}

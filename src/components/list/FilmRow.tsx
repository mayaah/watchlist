import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import type { Movie } from "../../types";
import Poster from "../Poster";
import { ChevronRightIcon } from "./icons";
import { metaLine } from "./metaLine";
import SeenTags from "./SeenTags";

interface FilmRowProps {
  movie: Movie;
  genreNames: Record<number, string>;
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
export default function FilmRow({ movie, genreNames }: FilmRowProps) {
  const meta = metaLine(movie, genreNames);
  return (
    <RowLink movie={movie}>
      <Poster movie={movie} className="h-[84px] w-14" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="text-[17px] leading-[1.2] font-bold tracking-[-0.01em]">{movie.title}</div>
        {meta && <div className="font-mono text-xs text-muted">{meta}</div>}
        <SeenTags movie={movie} />
      </div>
      <ChevronRightIcon />
    </RowLink>
  );
}

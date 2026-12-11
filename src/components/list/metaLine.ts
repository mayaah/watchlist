import type { Movie } from "../../types";
import { formatRuntime } from "../../utils/format";

/** The `year · runtime · genre` line (missing parts are left out). */
export function metaLine(movie: Movie, genreNames: Record<number, string>, withGenre = true): string {
  const genre = withGenre ? (movie.genres ?? []).map((id) => genreNames[id]).find(Boolean) : undefined;
  return [movie.year, formatRuntime(movie.runtime), genre].filter(Boolean).join(" · ");
}

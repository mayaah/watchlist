import type { Movie } from "../types";

interface PosterProps {
  movie: Pick<Movie, "title" | "fullPosterUrl">;
  /** Size, e.g. "w-14 h-21". Posters are always 2:3. */
  className: string;
  /** Text size for the placeholder tile's title. */
  placeholderText?: string;
}

/** A poster image (cropped to 2:3), or a tile with the title when there's none. */
export default function Poster({ movie, className, placeholderText = "text-[9px]" }: PosterProps) {
  if (movie.fullPosterUrl) {
    return (
      <img
        src={movie.fullPosterUrl}
        alt=""
        loading="lazy"
        className={`flex-none rounded-md bg-track object-cover ${className}`}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className={`flex flex-none items-end overflow-hidden rounded-md bg-track p-1.5 leading-[1.05] font-bold text-muted uppercase ${placeholderText} ${className}`}
    >
      {movie.title}
    </div>
  );
}

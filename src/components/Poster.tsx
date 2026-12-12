import { useState } from "react";
import type { Movie } from "../types";

interface PosterProps {
  movie: Pick<Movie, "title" | "fullPosterUrl">;
  /** Size, e.g. "w-14 h-21". Posters are always 2:3. */
  className: string;
  /** Text size and padding for the placeholder tile's title. */
  placeholderText?: string;
  /** Corner radius. */
  rounded?: string;
  /** Image description; leave empty when the title is right next to it. */
  alt?: string;
}

/** A poster image (cropped to 2:3), or a tile with the title when there's none or it won't load. */
export default function Poster({ movie, className, placeholderText = "text-[9px] p-1.5", rounded = "rounded-md", alt = "" }: PosterProps) {
  const [failedUrl, setFailedUrl] = useState<string>();

  if (movie.fullPosterUrl && movie.fullPosterUrl !== failedUrl) {
    return (
      <img
        src={movie.fullPosterUrl}
        alt={alt}
        loading="lazy"
        onError={() => setFailedUrl(movie.fullPosterUrl)}
        // The outline keeps dark posters from blending into the dark background.
        className={`flex-none bg-track object-cover dark:outline dark:-outline-offset-1 dark:outline-line ${rounded} ${className}`}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className={`flex flex-none items-end overflow-hidden bg-track leading-[1.05] font-bold text-muted uppercase ${rounded} ${placeholderText} ${className}`}
    >
      {movie.title}
    </div>
  );
}

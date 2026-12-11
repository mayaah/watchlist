export const TMDB_API_BASE = "https://api.themoviedb.org/3";

/**
 * TMDB v3 API key. Set VITE_TMDB_API_KEY in .env.local (see .env.example)
 * and in Netlify's environment variables.
 *
 * Note: VITE_* variables are bundled into the browser code, so this keeps the
 * key out of the source, not secret from visitors.
 */
export const TMDB_API_KEY: string = import.meta.env.VITE_TMDB_API_KEY ?? "";

if (!TMDB_API_KEY && import.meta.env.MODE !== "test") {
  console.error(
    "VITE_TMDB_API_KEY is not set: TMDB search and details will fail. " +
      "Copy .env.example to .env.local and add your key.",
  );
}

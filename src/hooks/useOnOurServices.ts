import { useEffect, useMemo, useState } from "react";
import { lookUpWhereToWatch } from "../services/tmdb";
import type { Movie } from "../types";
import { isOnOurs } from "../utils/services";
import type { WatchOffer } from "../utils/watchOffers";

const AT_ONCE = 8;

interface OnOurServices {
  /** Keys of the titles on at least one of our services. */
  keys: ReadonlySet<string>;
  checking: boolean;
  /** Nothing could be looked up, e.g. offline. */
  failed: boolean;
}

/**
 * Which of `movies` are on the `picked` services. Looks nothing up until
 * `enabled`, as it takes a request or two per title (cached for the visit).
 */
export function useOnOurServices(movies: Movie[], picked: ReadonlySet<number>, enabled: boolean): OnOurServices {
  // Per title: its offers, or null if the lookup failed.
  const [found, setFound] = useState<ReadonlyMap<string, WatchOffer[] | null>>(new Map());

  useEffect(() => {
    if (!enabled) return;
    let stale = false;
    const results = new Map<string, WatchOffer[] | null>();
    const queue = [...movies];
    const worker = async () => {
      for (let movie = queue.shift(); movie && !stale; movie = queue.shift()) {
        try {
          results.set(movie.key, (await lookUpWhereToWatch(movie))?.offers ?? []);
        } catch (e) {
          console.error(e);
          results.set(movie.key, null);
        }
      }
    };
    Promise.all(Array.from({ length: AT_ONCE }, worker)).then(() => !stale && setFound(results));
    return () => {
      stale = true;
    };
  }, [enabled, movies]);

  return useMemo(() => {
    const onOurs = movies.filter((movie) => found.get(movie.key)?.some((offer) => isOnOurs(offer, picked)));
    return {
      keys: new Set(onOurs.map((movie) => movie.key)),
      checking: enabled && movies.some((movie) => !found.has(movie.key)),
      failed: movies.length > 0 && movies.every((movie) => found.get(movie.key) === null),
    };
  }, [movies, picked, enabled, found]);
}

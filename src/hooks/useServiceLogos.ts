import { useEffect, useState } from "react";
import { getServiceLogos } from "../services/tmdb";

/** TMDB provider ID → logo path (cached after the first load). */
export function useServiceLogos(): Record<number, string | null> {
  const [logos, setLogos] = useState<Record<number, string | null>>({});
  useEffect(() => {
    let stale = false;
    getServiceLogos()
      .then((loaded) => !stale && setLogos(loaded))
      .catch(console.error);
    return () => {
      stale = true;
    };
  }, []);
  return logos;
}

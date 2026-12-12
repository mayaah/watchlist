import { useSearchParams } from "react-router";
import type { MediaType } from "../types";

/**
 * The Films/TV switch on the list pages. Kept in the URL (`?type=tv`) so it
 * survives switching between To watch and Watched, and a refresh.
 */
export function useMediaType(): [MediaType, (type: MediaType) => void] {
  const [params, setParams] = useSearchParams();
  const type: MediaType = params.get("type") === "tv" ? "tv" : "movie";

  const setType = (next: MediaType) =>
    setParams(
      (current) => {
        const updated = new URLSearchParams(current);
        if (next === "tv") updated.set("type", "tv");
        else updated.delete("type");
        return updated;
      },
      { replace: true },
    );

  return [type, setType];
}

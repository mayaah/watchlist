import type { ListView } from "../types";
import { useStored } from "./useStored";

const isListView = (value: unknown): value is ListView => value === "all" || value === "movie" || value === "tv";

/**
 * The All / Films / TV switch on To watch and Watched, remembered on this
 * device. It decides everything on those pages: the counts and both lists.
 */
export const useListView = () => useStored<ListView>("watchlist.view", isListView, "all");

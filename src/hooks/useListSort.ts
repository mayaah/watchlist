import { DEFAULT_SORT, isListSort } from "../utils/listSort";
import { useStored } from "./useStored";

/** The To watch sort order, remembered on this device. */
export const useListSort = () => useStored("watchlist.sort", isListSort, DEFAULT_SORT);

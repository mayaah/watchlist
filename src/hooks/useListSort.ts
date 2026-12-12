import { useState } from "react";
import { DEFAULT_SORT, isListSort, type ListSort } from "../utils/listSort";

const STORAGE_KEY = "watchlist.sort";

// Storage can be unavailable (e.g. blocked by browser settings); sorting then
// still works, it just isn't remembered.
function load(): ListSort {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isListSort(saved) ? saved : DEFAULT_SORT;
  } catch {
    return DEFAULT_SORT;
  }
}

/** The To watch sort order, remembered on this device. */
export function useListSort(): [ListSort, (sort: ListSort) => void] {
  const [sort, setSort] = useState(load);

  const change = (next: ListSort) => {
    setSort(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not remembered; see above.
    }
  };

  return [sort, change];
}

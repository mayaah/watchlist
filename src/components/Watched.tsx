import { useMemo, useState } from "react";
import { useListView } from "../hooks/useListView";
import { useMovies } from "../hooks/useMovies";
import { matchesSearch, toWatchOf, watchedOf } from "../utils/listFilters";
import { groupByMonth, watchedSummary } from "../utils/watchedGroups";
import { SortIcon } from "./list/icons";
import ListLayout from "./list/ListLayout";
import SearchField from "./list/SearchField";
import WatchedRow from "./list/WatchedRow";

/** The Watched list (`/watched`): by date watched, grouped by month. */
export default function Watched() {
  const { movies, loading } = useMovies();
  const [view, setView] = useListView();
  const [query, setQuery] = useState("");
  const [newestFirst, setNewestFirst] = useState(true);

  const watched = useMemo(() => watchedOf(movies, view), [movies, view]);
  const groups = useMemo(
    () => groupByMonth(watched.filter((movie) => matchesSearch(movie, query)), newestFirst),
    [watched, query, newestFirst],
  );

  return (
    <ListLayout
      tab="watched"
      view={view}
      onViewChange={setView}
      counts={{ toWatch: toWatchOf(movies, view).length, watched: watched.length }}
      controls={
        <>
          <div className="flex gap-2">
            <SearchField label="Search watched" value={query} onChange={setQuery} />
            <button
              type="button"
              onClick={() => setNewestFirst(!newestFirst)}
              aria-label={newestFirst ? "Sorted newest first. Show oldest first" : "Sorted oldest first. Show newest first"}
              className="flex h-[46px] flex-none items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-ink"
            >
              <SortIcon />
              {newestFirst ? "Newest" : "Oldest"}
            </button>
          </div>
          <p className="m-0 font-mono text-xs text-muted">{watchedSummary(watched, view)}</p>
        </>
      }
    >
      {groups.map((group) => (
        <section key={group.label}>
          <h2 className="sticky top-0 z-10 m-0 bg-paper pt-4 pb-1.5 font-mono text-xs font-medium tracking-[0.06em] text-muted">
            {group.label}
          </h2>
          {group.movies.map((movie) => (
            <WatchedRow key={movie.key} movie={movie} showType={view === "all"} />
          ))}
        </section>
      ))}
      {!loading && groups.length === 0 && (
        <p className="my-12 text-center text-[15px] text-muted">
          {watched.length === 0
            ? `Nothing watched yet. Mark ${view === "all" ? "something" : view === "tv" ? "a show" : "a film"} as watched from its page.`
            : "Nothing matches that search."}
        </p>
      )}
    </ListLayout>
  );
}

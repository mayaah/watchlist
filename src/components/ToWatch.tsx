import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useGenreNames } from "../hooks/useGenreNames";
import { useListSort } from "../hooks/useListSort";
import { useListView } from "../hooks/useListView";
import { useMember } from "../hooks/useMember";
import { useMoves } from "../hooks/useMoves";
import { useMovies } from "../hooks/useMovies";
import { useOnOurServices } from "../hooks/useOnOurServices";
import { useOurServices } from "../hooks/useOurServices";
import type { Movie } from "../types";
import {
  genreIdsIn,
  isWatching,
  type ListFilter,
  matchesFilter,
  matchesSearch,
  pickRandom,
  toWatchOf,
  watchedOf,
  watchingOf,
} from "../utils/listFilters";
import { isByDateAdded, sortMovies } from "../utils/listSort";
import FilmRow from "./list/FilmRow";
import FilterChips from "./list/FilterChips";
import { CheckIcon, ShuffleIcon, StopIcon, WatchingIcon } from "./list/icons";
import ListLayout from "./list/ListLayout";
import RowActions, { type RowAction } from "./list/RowActions";
import OurServicesChip from "./list/OurServicesChip";
import SearchField from "./list/SearchField";
import SortControl from "./list/SortControl";
import WatchingCard from "./list/WatchingCard";
import Toast from "./ui/Toast";

/** The To watch list (`/`, `/movies`): what's being watched now, then what's up next. */
export default function ToWatch() {
  const { movies, loading } = useMovies();
  const { person } = useMember();
  const { toast, closeToast, startWatching, stopWatching, markWatched } = useMoves();
  const [view, setView] = useListView();
  const genreNames = useGenreNames(view);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ListFilter | null>(null);
  const [sort, setSort] = useListSort();

  const toWatch = useMemo(() => toWatchOf(movies, view), [movies, view]);
  const upNext = useMemo(() => toWatch.filter((movie) => !isWatching(movie)), [toWatch]);
  // Searching narrows these too, but the filters don't.
  const watching = useMemo(
    () => watchingOf(movies, view).filter((movie) => matchesSearch(movie, query)),
    [movies, view, query],
  );

  const services = useOurServices();
  const servicesOn = filter?.kind === "onOurServices" && services.picked.size > 0;
  const onOurs = useOnOurServices(upNext, services.picked, servicesOn);
  // While checking (or if the services were all unticked), keep showing everything.
  const activeFilter = filter?.kind === "onOurServices" && (!servicesOn || onOurs.checking) ? null : filter;
  const shown = useMemo(
    () =>
      sortMovies(
        upNext.filter((movie) => matchesSearch(movie, query) && matchesFilter(movie, activeFilter, onOurs.keys)),
        sort,
      ),
    [upNext, query, activeFilter, onOurs.keys, sort],
  );
  const genres = useMemo(
    () =>
      genreIdsIn(upNext)
        .filter((id) => genreNames[id])
        .map((id) => ({ id, name: genreNames[id] }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [upNext, genreNames],
  );

  const changeView = (next: typeof view) => {
    setView(next);
    if (filter?.kind === "genre") setFilter(null); // films and TV have different genres
  };
  const randomLabel = `Pick a random ${view === "all" ? "title" : view === "tv" ? "show" : "film"}`;

  const watchedAction = (movie: Movie): RowAction => ({
    label: "Watched",
    icon: <CheckIcon />,
    className: "bg-done-bg text-done-fg",
    onSelect: () => markWatched(movie),
  });
  const upNextActions = (movie: Movie): RowAction[] => [
    { label: "Watching", icon: <WatchingIcon size={18} />, className: "bg-watching-bg text-watching-fg", onSelect: () => startWatching(movie) },
    watchedAction(movie),
  ];
  const watchingActions = (movie: Movie): RowAction[] => [
    { label: "Stop", icon: <StopIcon />, className: "bg-track text-ink", onSelect: () => stopWatching(movie) },
    watchedAction(movie),
  ];

  // Random pick from what's on screen under Up next, so it respects search and filters.
  const shuffle = () => {
    const pick = pickRandom(shown);
    if (pick) navigate(`/movie/${pick.key}`, { state: { from: pathname + search } });
  };

  return (
    <ListLayout
      tab="toWatch"
      view={view}
      onViewChange={changeView}
      counts={{ toWatch: toWatch.length, watched: watchedOf(movies, view).length }}
      controls={
        <>
          <div className="flex gap-2">
            <SearchField label="Search to watch" value={query} onChange={setQuery} />
            <button
              type="button"
              aria-label={randomLabel}
              title={randomLabel}
              onClick={shuffle}
              disabled={shown.length === 0}
              className="flex size-[46px] flex-none items-center justify-center rounded-xl border border-line bg-surface text-ink disabled:opacity-40"
            >
              <ShuffleIcon />
            </button>
          </div>
          <FilterChips value={filter} onChange={setFilter} genres={genres}>
            <OurServicesChip
              status={services.loading ? "loading" : services.picked.size === 0 ? "notSetUp" : onOurs.checking ? "checking" : "ready"}
              on={servicesOn}
              count={onOurs.keys.size}
              onToggle={() => setFilter(servicesOn ? null : { kind: "onOurServices" })}
            />
          </FilterChips>
        </>
      }
    >
      {watching.length > 0 && (
        <section aria-labelledby="watching-now" className="flex flex-col gap-2 pt-3.5 pb-1.5">
          <h2 id="watching-now" className="flex items-center gap-1.5 font-mono text-xs font-medium tracking-[0.06em] text-watching-fg">
            <WatchingIcon size={11} />
            WATCHING NOW · {watching.length}
          </h2>
          <ul className="flex flex-col gap-2">
            {watching.map((movie) => (
              <WatchingCard
                key={movie.key}
                movie={movie}
                showType={view === "all"}
                onDone={person ? () => markWatched(movie) : undefined}
                actions={person ? watchingActions(movie) : undefined}
              />
            ))}
          </ul>
        </section>
      )}
      {!loading && (
        <div className="flex items-center justify-between pt-1.5 pb-0.5">
          <h2 className="font-mono text-xs font-medium tracking-[0.06em] text-muted">UP NEXT · {shown.length}</h2>
          <SortControl value={sort} onChange={setSort} view={view} />
        </div>
      )}
      {shown.map((movie) => (
        // Full width, so a swiped row slides off the edge of the screen.
        <RowActions
          key={movie.key}
          title={movie.title}
          actions={person ? upNextActions(movie) : undefined}
          className="-mx-5"
          rowClassName="bg-paper px-5"
        >
          <FilmRow movie={movie} genreNames={genreNames} showAdded={isByDateAdded(sort)} showType={view === "all"} />
        </RowActions>
      ))}
      {!loading && shown.length === 0 && !(query && watching.length > 0) && (
        <p className="my-12 text-center text-[15px] text-muted">
          {upNext.length === 0
            ? `Nothing ${toWatch.length === 0 ? "to watch yet" : "up next"}. Add ${view === "all" ? "something" : view === "tv" ? "a show" : "a film"} with +.`
            : servicesOn && onOurs.failed
              ? "Couldn't check your services. Check your connection and try again."
              : "Nothing matches that filter."}
        </p>
      )}
      <Toast message={toast} onClose={closeToast} />
    </ListLayout>
  );
}

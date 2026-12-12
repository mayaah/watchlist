import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useGenreNames } from "../hooks/useGenreNames";
import { useListSort } from "../hooks/useListSort";
import { useMediaType } from "../hooks/useMediaType";
import { useMovies } from "../hooks/useMovies";
import { useOnOurServices } from "../hooks/useOnOurServices";
import { useOurServices } from "../hooks/useOurServices";
import {
  genreIdsIn,
  type ListFilter,
  matchesFilter,
  matchesSearch,
  pickRandom,
  toWatchOf,
  watchedOf,
} from "../utils/listFilters";
import { isByDateAdded, sortMovies } from "../utils/listSort";
import { countLabel } from "../utils/watchedGroups";
import FilmRow from "./list/FilmRow";
import FilterChips from "./list/FilterChips";
import { ShuffleIcon } from "./list/icons";
import ListLayout from "./list/ListLayout";
import OurServicesChip from "./list/OurServicesChip";
import SearchField from "./list/SearchField";
import SortControl from "./list/SortControl";

/** The To watch list (`/`, `/movies`). */
export default function ToWatch() {
  const { movies, loading } = useMovies();
  const [type, setType] = useMediaType();
  const genreNames = useGenreNames(type);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ListFilter | null>(null);
  const [sort, setSort] = useListSort();

  const toWatch = useMemo(() => toWatchOf(movies, type), [movies, type]);

  const services = useOurServices();
  const servicesOn = filter?.kind === "onOurServices" && services.picked.size > 0;
  const onOurs = useOnOurServices(toWatch, services.picked, servicesOn);
  // While checking (or if the services were all unticked), keep showing everything.
  const activeFilter = filter?.kind === "onOurServices" && (!servicesOn || onOurs.checking) ? null : filter;
  const shown = useMemo(
    () =>
      sortMovies(
        toWatch.filter((movie) => matchesSearch(movie, query) && matchesFilter(movie, activeFilter, onOurs.keys)),
        sort,
      ),
    [toWatch, query, activeFilter, onOurs.keys, sort],
  );
  const genres = useMemo(
    () =>
      genreIdsIn(toWatch)
        .filter((id) => genreNames[id])
        .map((id) => ({ id, name: genreNames[id] }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [toWatch, genreNames],
  );

  const changeType = (next: typeof type) => {
    setType(next);
    setFilter(null); // genre IDs differ between films and TV
  };

  // Random pick from what's on screen, so it respects search and filters.
  const shuffle = () => {
    const pick = pickRandom(shown);
    if (pick) navigate(`/movie/${pick.key}`, { state: { from: pathname + search } });
  };

  return (
    <ListLayout
      tab="toWatch"
      type={type}
      onTypeChange={changeType}
      counts={{ toWatch: toWatch.length, watched: watchedOf(movies, type).length }}
      controls={
        <>
          <div className="flex gap-2">
            <SearchField label="Search to watch" value={query} onChange={setQuery} />
            <button
              type="button"
              aria-label={type === "tv" ? "Pick a random show" : "Pick a random film"}
              title={type === "tv" ? "Pick a random show" : "Pick a random film"}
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
      {!loading && (
        <div className="flex items-center justify-between pt-1.5 pb-0.5">
          <span className="font-mono text-xs text-muted">{countLabel(shown.length, type)}</span>
          <SortControl value={sort} onChange={setSort} type={type} />
        </div>
      )}
      {shown.map((movie) => (
        <FilmRow key={movie.key} movie={movie} genreNames={genreNames} showAdded={isByDateAdded(sort)} />
      ))}
      {!loading && shown.length === 0 && (
        <p className="my-12 text-center text-[15px] text-muted">
          {toWatch.length === 0
            ? `Nothing to watch yet. Add ${type === "tv" ? "a show" : "a film"} with +.`
            : servicesOn && onOurs.failed
              ? "Couldn't check your services. Check your connection and try again."
              : "Nothing matches that filter."}
        </p>
      )}
    </ListLayout>
  );
}

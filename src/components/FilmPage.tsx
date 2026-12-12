import { type ReactNode, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { useGenreNames } from "../hooks/useGenreNames";
import { useLanguageNames } from "../hooks/useLanguageNames";
import { useMember } from "../hooks/useMember";
import { useMovie } from "../hooks/useMovie";
import { type MovieUpdate, setRating, updateMovie } from "../services/movies";
import { type Movie, type Person, PERSON_NAMES } from "../types";
import { addedAt, addedDay } from "../utils/addedDate";
import { formatRuntime, formatWatchedDay } from "../utils/format";
import DateButton from "./film/DateButton";
import RatingsCard from "./film/RatingsCard";
import SeenPill from "./film/SeenPill";
import SeenTag from "./film/SeenTag";
import TrailerPlayer from "./film/TrailerPlayer";
import WhereToWatchCard from "./film/WhereToWatchCard";
import { CheckIcon, ChevronLeftIcon, LockIcon, WatchingIcon } from "./list/icons";
import SignInButton from "./member/SignInButton";
import Poster from "./Poster";

/** The film page (`/movie/:id`), for films and TV shows. */
export default function FilmPage() {
  const { id } = useParams<{ id: string }>();
  const { movie, loading } = useMovie(id);
  const member = useMember();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <div className="mx-auto max-w-[640px]">
      <TopBar editTo={movie ? `/movie/${movie.key}/edit` : undefined} />
      {/* Wait to know who's looking, so the page doesn't switch versions. */}
      {movie ? (
        !member.loading && <Film key={movie.key} movie={movie} me={member.person} />
      ) : (
        !loading && <p className="px-5 py-12 text-center text-[15px] text-muted">This title isn't on the watchlist (anymore).</p>
      )}
    </div>
  );
}

function TopBar({ editTo }: { editTo?: string }) {
  const { person, loading } = useMember();
  // Where the list row or shuffle sent us from; opened directly, go to To watch.
  const { state } = useLocation();
  const from = (state as { from?: string } | null)?.from ?? "/movies";

  return (
    <div className="flex items-center justify-between border-b border-line py-2 pr-3 pl-1">
      <Link to={from} className="flex h-11 items-center gap-1 px-2 text-[15px] font-medium">
        <ChevronLeftIcon />
        {from.startsWith("/watched") ? "Watched" : "To watch"}
      </Link>
      {editTo && person && (
        <Link to={editTo} state={state} className="flex h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold">
          Edit
        </Link>
      )}
      {editTo && !person && !loading && (
        <SignInButton className="flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold">
          <LockIcon />
          Sign in to edit
        </SignInButton>
      )}
    </div>
  );
}

/** "12 Dec 2026 · Maya", or only the date for titles from before sign-in. */
function addedFact({ key, addedBy }: Movie): string | undefined {
  const time = addedAt(key);
  if (time === undefined) return undefined;
  const { day, year } = addedDay(time);
  return [`${day} ${year}`, addedBy && PERSON_NAMES[addedBy]].filter(Boolean).join(" · ");
}

/** `me` is null for visitors: they see everything, without any controls. */
function Film({ movie, me }: { movie: Movie; me: Person | null }) {
  const canEdit = me !== null;
  const genreNames = useGenreNames(movie.type);
  const languageNames = useLanguageNames();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  // Writes go straight to Firebase; the live subscription updates the page.
  const run = async (write: () => Promise<void>) => {
    setSaving(true);
    setError(false);
    try {
      await write();
    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setSaving(false);
    }
  };
  const save = (changes: MovieUpdate) => run(() => updateMovie(movie.key, changes));

  const genres = (movie.genres ?? []).map((genreId) => genreNames[genreId]).filter(Boolean).join(", ");
  const facts: [label: string, value: ReactNode][] = [
    ["YEAR", movie.year],
    ["TIME", formatRuntime(movie.runtime)],
    ["GENRE", genres],
    ["LANG", movie.language && languageNames[movie.language]],
    ["ADDED", addedFact(movie)],
  ];

  return (
    <div className="flex flex-col gap-5 px-5 pt-5 pb-9">
      <div className="flex gap-4">
        <Poster
          movie={movie}
          className="h-48 w-32"
          rounded="rounded-lg"
          placeholderText="text-[17px] p-2.5"
          alt={`${movie.title} poster`}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <h1 className="m-0 text-2xl leading-[1.12] font-bold tracking-[-0.02em]">{movie.title}</h1>
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-1 font-mono text-xs">
            {facts
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted">{label}</dt>
                  <dd className="m-0">{value}</dd>
                </div>
              ))}
          </dl>
        </div>
      </div>

      <Status movie={movie} canEdit={canEdit} saving={saving} onSave={save} />

      {(movie.watchedDate !== undefined || movie.samHasSeen || movie.mayaHasSeen) && (
        <RatingsCard
          ratings={movie.ratings ?? {}}
          me={me}
          onRate={(stars) => me && run(() => setRating(movie.key, me, stars))}
        />
      )}

      {(canEdit || movie.samHasSeen || movie.mayaHasSeen) && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-xs text-muted">SEEN BEFORE</span>
          {canEdit ? (
            <>
              <SeenPill who="Sam" on={!!movie.samHasSeen} disabled={saving} onToggle={() => save({ samHasSeen: !movie.samHasSeen })} />
              <SeenPill who="Maya" on={!!movie.mayaHasSeen} disabled={saving} onToggle={() => save({ mayaHasSeen: !movie.mayaHasSeen })} />
            </>
          ) : (
            <>
              {movie.samHasSeen && <SeenTag person="sam">Sam</SeenTag>}
              {movie.mayaHasSeen && <SeenTag person="maya">Maya</SeenTag>}
            </>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="-mt-2 text-sm text-play">
          Couldn't save. Check your connection and try again.
        </p>
      )}

      {movie.description && <p className="m-0 text-base leading-[1.55] text-prose">{movie.description}</p>}

      {movie.trailerUrl && <TrailerPlayer key={movie.trailerUrl} url={movie.trailerUrl} title={`${movie.title} trailer`} />}

      <WhereToWatchCard movie={movie} />

      <div className="flex flex-col gap-2">
        <span className="font-mono text-xs text-muted">NOTES</span>
        {!canEdit && !movie.notes ? (
          <p className="text-[15px] text-muted">No notes.</p>
        ) : (
          <div className="min-h-[72px] rounded-xl border border-line bg-surface px-4 py-3.5 text-[15px] whitespace-pre-wrap">
            {movie.notes || <span className="text-placeholder">No notes yet</span>}
          </div>
        )}
      </div>
    </div>
  );
}

interface StatusProps {
  movie: Movie;
  canEdit: boolean;
  saving: boolean;
  onSave: (changes: MovieUpdate) => void;
}

const bar = "flex h-[54px] items-center justify-between rounded-[14px] pr-1 pl-4";
const barLabel = "flex items-center gap-2 text-[15px] font-bold whitespace-nowrap";
const barAction = "h-11 cursor-pointer px-3 text-sm font-semibold underline disabled:opacity-60";
const bigButton =
  "flex h-[54px] cursor-pointer items-center justify-center gap-2 rounded-[14px] text-base font-bold disabled:opacity-60";
const pill = "flex h-[34px] items-center gap-1.5 self-start rounded-full px-3 text-sm font-bold";

/** To watch, Watching or Watched, with the buttons to move it along (or back). */
function Status({ movie: { watchingSince, watchedDate }, canEdit, saving, onSave }: StatusProps) {
  if (watchedDate !== undefined) {
    if (!canEdit) {
      return (
        <div className={`${pill} bg-done-bg text-done-fg`}>
          <CheckIcon size={18} />
          Watched · {formatWatchedDay(watchedDate)}
        </div>
      );
    }
    return (
      <div className={`${bar} bg-done-bg text-done-fg`}>
        <span className={barLabel}>
          <CheckIcon size={18} />
          Watched ·
          <DateButton
            label="Change watched date"
            value={watchedDate}
            onChange={(time) => onSave({ watchedDate: time })}
            pressed="has-active:bg-done-pressed"
          />
        </span>
        {/* Back to Watching if it has a start date, otherwise to To watch. */}
        <button type="button" disabled={saving} onClick={() => onSave({ watchedDate: null })} className={barAction}>
          Undo
        </button>
      </div>
    );
  }

  const markWatched = () => onSave({ watchedDate: Date.now() });

  if (watchingSince !== undefined) {
    if (!canEdit) {
      return (
        <div className={`${pill} bg-watching-bg text-watching-fg`}>
          <WatchingIcon />
          Watching · since {formatWatchedDay(watchingSince)}
        </div>
      );
    }
    return (
      <div className="flex flex-col gap-2.5">
        <div className={`${bar} bg-watching-bg text-watching-fg`}>
          <span className={barLabel}>
            <WatchingIcon />
            Watching ·
            <DateButton
              label="Change start date"
              prefix="since"
              value={watchingSince}
              onChange={(time) => onSave({ watchingSince: time })}
              pressed="has-active:bg-watching-line"
            />
          </span>
          <button type="button" disabled={saving} onClick={() => onSave({ watchingSince: null })} className={barAction}>
            Stop
          </button>
        </div>
        <button type="button" disabled={saving} onClick={markWatched} className={`${bigButton} bg-ink text-paper`}>
          <CheckIcon size={18} />
          Mark as watched
        </button>
      </div>
    );
  }

  if (!canEdit) return null;
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <button
        type="button"
        disabled={saving}
        onClick={() => onSave({ watchingSince: Date.now() })}
        className={`${bigButton} border border-watching-line bg-watching-bg text-watching-fg`}
      >
        <WatchingIcon />
        Start watching
      </button>
      <button type="button" disabled={saving} onClick={markWatched} className={`${bigButton} bg-ink text-paper`}>
        <CheckIcon size={18} />
        Watched
      </button>
    </div>
  );
}

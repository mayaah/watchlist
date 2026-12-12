import { type ReactNode, useRef, useState } from "react";
import { Link, type LinkProps } from "react-router";
import { useGenreNames } from "../../hooks/useGenreNames";
import { getPosterUrl, getRuntime, getTrailerUrl, type TmdbSearchResult } from "../../services/tmdb";
import type { MediaType, Movie } from "../../types";
import { findDuplicate } from "../../utils/duplicates";
import SeenPill from "../film/SeenPill";
import { metaLine } from "../list/metaLine";
import Poster from "../Poster";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import DuplicateNotice from "./DuplicateNotice";
import GenreChips from "./GenreChips";
import LanguagePicker from "./LanguagePicker";
import type { MovieFormValues } from "./movieFormValues";
import TitleSearch from "./TitleSearch";
import TypeSwitch from "./TypeSwitch";

interface FilmFormProps {
  heading: string;
  initialValues: MovieFormValues;
  cancelTo: Pick<LinkProps, "to" | "state" | "replace">;
  submitLabel: string;
  /** Titles to warn about when the form is about to repeat one (when adding). */
  warnAbout?: Movie[];
  /** Save and navigate away; a rejection shows an error and keeps the form. */
  onSubmit: (values: MovieFormValues) => Promise<void>;
  /** Extra content at the end of the form (Delete, when editing). */
  children?: ReactNode;
}

const NOTES_HINT = "Who recommended it, where it's streaming…";
const digits = (text: string) => text.replace(/\D/g, "");

/** The Add/Edit screen: TMDB search, every field of a title, and a sticky save button. */
export default function FilmForm({ heading, initialValues, cancelTo, submitLabel, warnAbout, onSubmit, children }: FilmFormProps) {
  const [values, setValues] = useState(initialValues);
  // The search result the form was filled from, and whether its details have arrived.
  const [picked, setPicked] = useState<{ result: TmdbSearchResult; ready: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const genreNames = useGenreNames(values.type);
  const latestPick = useRef(0);
  // Film and TV genres have different IDs, so each type keeps its own selection.
  const otherGenres = useRef<number[]>([]);

  const set = <K extends keyof MovieFormValues>(field: K, value: MovieFormValues[K]) =>
    setValues((current) => ({ ...current, [field]: value }));

  // Renamed by hand, it may be another title, so it's no longer tied to the search result.
  const setIdentity = (field: "title" | "year", value: string) =>
    setValues((current) => ({ ...current, [field]: value, tmdbId: null }));

  const changeType = (type: MediaType) => {
    if (type === values.type) return;
    const genres = otherGenres.current;
    otherGenres.current = values.genres;
    latestPick.current++; // ignore details still loading for the other type
    setPicked(null);
    setValues((current) => ({ ...current, type, genres, tmdbId: null }));
  };

  const fillFrom = async (result: TmdbSearchResult) => {
    const pick = ++latestPick.current;
    const { type } = values;
    setPicked({ result, ready: false });
    // Each lookup is optional: a title with no trailer or runtime on TMDB
    // still fills in everything else.
    const [runtime, trailerUrl, posterUrl] = await Promise.all([
      getRuntime(type, result.id).catch(() => undefined),
      getTrailerUrl(type, result.id).catch(() => undefined),
      getPosterUrl(result.posterPath).catch(() => undefined),
    ]);
    if (pick !== latestPick.current) return; // another result was picked meanwhile
    setValues((current) => ({
      ...current,
      title: result.title,
      tmdbId: result.id,
      description: result.overview,
      genres: result.genreIds,
      language: result.language,
      year: result.year ?? "",
      runtime: runtime === undefined ? "" : String(runtime),
      fullPosterUrl: posterUrl ?? "",
      trailerUrl: trailerUrl ?? "",
    }));
    setPicked({ result, ready: true });
  };

  const submit = async () => {
    setSaving(true);
    setError(false);
    try {
      await onSubmit(values);
    } catch (e) {
      console.error(e);
      setError(true);
      setSaving(false);
    }
  };

  // Not while saving: the new title itself shows up on the list then.
  const duplicate = warnAbout && !saving ? findDuplicate(warnAbout, values) : undefined;
  const meta = metaLine(
    { key: "", type: values.type, title: values.title, year: values.year, runtime: Number(values.runtime) || undefined, genres: values.genres },
    genreNames,
  );

  return (
    <div className="mx-auto flex h-dvh max-w-[640px] flex-col">
      <header className="grid flex-none grid-cols-[1fr_auto_1fr] items-center border-b border-line px-3 py-2">
        <Link {...cancelTo} className="flex h-11 items-center justify-self-start px-2 text-[15px] font-medium">
          Cancel
        </Link>
        <h1 className="text-[17px] font-bold">{heading}</h1>
      </header>

      <main className="scrollbar-none flex flex-1 flex-col gap-5 overflow-y-auto px-5 pt-4 pb-6">
        <TypeSwitch value={values.type} onChange={changeType} />

        <div className="flex flex-col gap-2">
          <TitleSearch key={values.type} type={values.type} onSelect={fillFrom} />
          {picked && !picked.ready && <p className="text-[13px] text-muted">Getting the details…</p>}
          {picked?.ready && (
            <>
              <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-2.5">
                <Poster movie={values} className="h-[72px] w-12" placeholderText="text-[8px] p-1" />
                <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                  <span className="text-base font-bold">{values.title}</span>
                  {meta && <span className="font-mono text-xs text-muted">{meta}</span>}
                </div>
                <span className="flex h-[26px] flex-none items-center rounded-full bg-done-bg px-2.5 text-xs font-semibold text-done-fg">
                  Filled in
                </span>
              </div>
              {duplicate && <DuplicateNotice movie={duplicate} />}
              <p className="text-[13px] text-muted">Details below came from search. Check them, then save.</p>
            </>
          )}
        </div>

        <Section title="Seen before?">
          <div className="grid grid-cols-2 gap-2.5">
            <SeenPill large who="Sam" on={values.samHasSeen} onToggle={() => set("samHasSeen", !values.samHasSeen)} />
            <SeenPill large who="Maya" on={values.mayaHasSeen} onToggle={() => set("mayaHasSeen", !values.mayaHasSeen)} />
          </div>
        </Section>

        <Section title="Details">
          <Field label="TITLE" htmlFor="title">
            <Input id="title" required value={values.title} onChange={(e) => setIdentity("title", e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-2.5">
            <Field label="YEAR" htmlFor="year">
              <Input id="year" inputMode="numeric" maxLength={4} value={values.year} onChange={(e) => setIdentity("year", digits(e.target.value))} />
            </Field>
            <Field label={values.type === "tv" ? "EPISODE (MINS)" : "RUNTIME (MINS)"} htmlFor="runtime">
              <Input id="runtime" inputMode="numeric" value={values.runtime} onChange={(e) => set("runtime", digits(e.target.value))} />
            </Field>
          </div>
          {/* Typed in by hand, there is no search result to show it under. */}
          {duplicate && !picked && <DuplicateNotice movie={duplicate} />}
          <div role="group" aria-labelledby="genres-label" className="flex flex-col gap-1.5">
            <span id="genres-label" className="font-mono text-xs text-muted">GENRES</span>
            <GenreChips type={values.type} value={values.genres} onChange={(genres) => set("genres", genres)} />
          </div>
          <Field label="LANGUAGE" htmlFor="language">
            <LanguagePicker id="language" value={values.language || undefined} onChange={(code) => set("language", code)} />
          </Field>
          <Field label="DESCRIPTION" htmlFor="description">
            <Textarea id="description" rows={3} value={values.description} onChange={(e) => set("description", e.target.value)} />
          </Field>
        </Section>

        <Section title="Poster & trailer">
          <div className="flex items-start gap-3">
            <Poster movie={values} className="h-24 w-16" placeholderText="text-[9px] p-[5px]" alt="Poster preview" />
            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
              <Field label="POSTER URL" htmlFor="posterUrl">
                <Input id="posterUrl" type="url" placeholder="https://" value={values.fullPosterUrl} onChange={(e) => set("fullPosterUrl", e.target.value)} />
              </Field>
              <Field label="TRAILER URL" htmlFor="trailerUrl">
                <Input id="trailerUrl" type="url" placeholder="YouTube link" value={values.trailerUrl} onChange={(e) => set("trailerUrl", e.target.value)} />
              </Field>
            </div>
          </div>
        </Section>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="notes" className="text-[15px] font-bold">Notes</label>
          <Textarea id="notes" rows={2} placeholder={NOTES_HINT} value={values.notes} onChange={(e) => set("notes", e.target.value)} />
        </div>

        {children}
      </main>

      <footer className="flex-none border-t border-line px-5 pt-3 pb-6">
        {error && (
          <p role="alert" className="mb-2 text-center text-sm text-play">
            Couldn't save. Check your connection and try again.
          </p>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={saving || !values.title.trim()}
          className="flex h-[54px] w-full cursor-pointer items-center justify-center rounded-[14px] bg-ink text-base font-bold text-paper disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitLabel}
        </button>
      </footer>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[15px] font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={htmlFor} className="font-mono text-xs text-muted">{label}</label>
      {children}
    </div>
  );
}

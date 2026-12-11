import { type ChangeEvent, type ReactNode, useState } from "react";
import { getPosterUrl, getRuntime, getTrailerUrl, type TmdbSearchResult } from "../../services/tmdb";
import type { MediaType } from "../../types";
import GenrePicker from "./GenrePicker";
import LanguagePicker from "./LanguagePicker";
import type { MovieFormValues } from "./movieFormValues";
import TitleSearch from "./TitleSearch";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";

type TextField = "title" | "year" | "description" | "runtime" | "fullPosterUrl" | "trailerUrl" | "notes";

interface MovieFormProps {
  initialValues: MovieFormValues;
  /** The buttons at the bottom; they get the current values. */
  renderActions: (values: MovieFormValues) => ReactNode;
}

/** The Add/Edit form: TMDB search plus every field of a title. */
export default function MovieForm({ initialValues, renderActions }: MovieFormProps) {
  const [values, setValues] = useState(initialValues);

  const set = <K extends keyof MovieFormValues>(field: K, value: MovieFormValues[K]) =>
    setValues((current) => ({ ...current, [field]: value }));

  const onText =
    (field: TextField) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      set(field, event.target.value);

  const setType = (type: MediaType) => set("type", type);

  const onSearchSelect = async (selected: TmdbSearchResult) => {
    const type = values.type;
    // Each lookup is optional: a title with no trailer or runtime on TMDB
    // still fills in everything else.
    const [runtime, trailerUrl, posterUrl] = await Promise.all([
      getRuntime(type, selected.id).catch(() => undefined),
      getTrailerUrl(type, selected.id).catch(() => undefined),
      getPosterUrl(selected.posterPath).catch(() => undefined),
    ]);
    setValues((current) => ({
      ...current,
      title: selected.title,
      description: selected.overview,
      genres: selected.genreIds,
      language: selected.language,
      year: selected.year ?? "",
      runtime: runtime === undefined ? "" : String(runtime),
      fullPosterUrl: posterUrl ?? "",
      trailerUrl: trailerUrl ?? "",
    }));
  };

  return (
    // `capitalize` is a deliberate look: typed text shows Title Case, but is saved as typed.
    <div className="mb-6 text-[17px] capitalize">
      <div className="mb-4">
        <label className="mr-4">
          <input
            className="mr-2"
            type="radio"
            name="type"
            value="movie"
            checked={values.type === "movie"}
            onChange={() => setType("movie")}
          />
          Movie
        </label>
        <label>
          <input
            className="mr-2"
            type="radio"
            name="type"
            value="tv"
            checked={values.type === "tv"}
            onChange={() => setType("tv")}
          />
          TV
        </label>
      </div>
      <TitleSearch key={values.type} type={values.type} onSelect={onSearchSelect} />
      <div className="mt-6 mb-4">
        <label htmlFor="title">Title</label>
        <Input type="text" id="title" required value={values.title} onChange={onText("title")} />
      </div>
      <div className="mb-4">
        <label htmlFor="year">Year</label>
        <Input type="text" id="year" value={values.year} onChange={onText("year")} />
      </div>
      <div className="mb-4">
        <label htmlFor="description">Description</label>
        <Textarea id="description" value={values.description} onChange={onText("description")} />
      </div>
      <div className="mb-4">
        <label htmlFor="genres">Genres</label>
        {/* Movie and TV genres are different TMDB lists with different IDs. */}
        <GenrePicker id="genres" type={values.type} value={values.genres} onChange={(genres) => set("genres", genres)} />
      </div>
      <div className="mb-4">
        <label htmlFor="language">Language</label>
        <LanguagePicker id="language" value={values.language || undefined} onChange={(code) => set("language", code)} />
      </div>
      <div className="mb-4">
        <label htmlFor="runtime">{values.type === "movie" ? "Runtime" : "Average Episode Run Time"}</label>
        <Input type="number" min="0" id="runtime" value={values.runtime} onChange={onText("runtime")} />
      </div>
      <div className="mb-4">
        <label className="mr-4">
          <input
            className="mr-2"
            type="checkbox"
            checked={values.samHasSeen}
            onChange={(event) => set("samHasSeen", event.target.checked)}
          />
          Sam Has Seen
        </label>
        <label>
          <input
            className="mr-2"
            type="checkbox"
            checked={values.mayaHasSeen}
            onChange={(event) => set("mayaHasSeen", event.target.checked)}
          />
          Maya Has Seen
        </label>
      </div>
      <div className="mb-4">
        <label htmlFor="posterUrl">Poster URL</label>
        <Input type="text" id="posterUrl" value={values.fullPosterUrl} onChange={onText("fullPosterUrl")} />
      </div>
      {values.fullPosterUrl && <img className="mb-4 h-auto max-w-full" src={values.fullPosterUrl} alt="Poster preview" />}

      <div className="mb-4">
        <label htmlFor="trailerUrl">Trailer URL</label>
        <Input type="text" id="trailerUrl" value={values.trailerUrl} onChange={onText("trailerUrl")} />
      </div>
      {values.trailerUrl && (
        <iframe className="mb-4 max-w-full" width="420" height="315" src={values.trailerUrl} title="Trailer preview" allowFullScreen />
      )}

      <div>
        <label htmlFor="notes">Notes</label>
        <Textarea id="notes" value={values.notes} onChange={onText("notes")} />
      </div>
      {renderActions(values)}
    </div>
  );
}

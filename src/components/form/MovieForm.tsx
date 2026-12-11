import { type ChangeEvent, type ReactNode, useState } from "react";
import { getPosterUrl, getRuntime, getTrailerUrl, type TmdbSearchResult } from "../../services/tmdb";
import type { MediaType } from "../../types";
import GenrePicker from "./GenrePicker";
import LanguagePicker from "./LanguagePicker";
import type { MovieFormValues } from "./movieFormValues";
import TitleSearch from "./TitleSearch";
import "../style.css";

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
    <div className="mb-4" style={{ fontSize: "17px", textTransform: "capitalize" }}>
      <div className="form-group mb-3">
        <label className="me-3">
          <input
            className="me-2"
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
            className="me-2"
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
      <div className="form-group mt-4 mb-3">
        <label htmlFor="title">Title</label>
        <input type="text" className="form-control" id="title" required value={values.title} onChange={onText("title")} />
      </div>
      <div className="form-group mb-3">
        <label htmlFor="year">Year</label>
        <input type="text" className="form-control" id="year" value={values.year} onChange={onText("year")} />
      </div>
      <div className="form-group mb-3">
        <label htmlFor="description">Description</label>
        <textarea className="form-control" id="description" value={values.description} onChange={onText("description")} />
      </div>
      <div className="form-group mb-3">
        <label htmlFor="genres">Genres</label>
        {/* Movie and TV genres are different TMDB lists with different IDs. */}
        <GenrePicker id="genres" type={values.type} value={values.genres} onChange={(genres) => set("genres", genres)} />
      </div>
      <div className="form-group mb-3">
        <label htmlFor="language">Language</label>
        <LanguagePicker id="language" value={values.language || undefined} onChange={(code) => set("language", code)} />
      </div>
      <div className="form-group mb-3">
        <label htmlFor="runtime">{values.type === "movie" ? "Runtime" : "Average Episode Run Time"}</label>
        <input type="number" min="0" className="form-control" id="runtime" value={values.runtime} onChange={onText("runtime")} />
      </div>
      <div className="form-group mb-3">
        <label className="me-3">
          <input
            className="me-2"
            type="checkbox"
            checked={values.samHasSeen}
            onChange={(event) => set("samHasSeen", event.target.checked)}
          />
          Sam Has Seen
        </label>
        <label>
          <input
            className="me-2"
            type="checkbox"
            checked={values.mayaHasSeen}
            onChange={(event) => set("mayaHasSeen", event.target.checked)}
          />
          Maya Has Seen
        </label>
      </div>
      <div className="form-group mb-3">
        <label htmlFor="posterUrl">Poster URL</label>
        <input type="text" className="form-control" id="posterUrl" value={values.fullPosterUrl} onChange={onText("fullPosterUrl")} />
      </div>
      {values.fullPosterUrl && <img className="mb-3" src={values.fullPosterUrl} alt="Poster preview" />}

      <div className="form-group mb-3">
        <label htmlFor="trailerUrl">Trailer URL</label>
        <input type="text" className="form-control" id="trailerUrl" value={values.trailerUrl} onChange={onText("trailerUrl")} />
      </div>
      {values.trailerUrl && (
        <iframe className="mb-3" width="420" height="315" src={values.trailerUrl} title="Trailer preview" allowFullScreen />
      )}

      <div className="form-group">
        <label htmlFor="notes">Notes</label>
        <textarea className="form-control" id="notes" value={values.notes} onChange={onText("notes")} />
      </div>
      {renderActions(values)}
    </div>
  );
}

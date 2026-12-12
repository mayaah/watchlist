import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useMovie } from "../hooks/useMovie";
import { removeMovie, updateMovie } from "../services/movies";
import type { Movie } from "../types";
import FilmForm from "./form/FilmForm";
import { toFormValues, toMovieWrite } from "./form/movieFormValues";

/** Edit a film or show (`/movie/:id/edit`). */
export default function EditFilm() {
  const { id } = useParams<{ id: string }>();
  const { movie, loading } = useMovie(id);

  if (movie) return <EditForm key={movie.key} movie={movie} />;
  if (loading) return null;
  return (
    <p className="px-5 py-12 text-center text-[15px] text-muted">
      This title isn't on the watchlist (anymore). <Link to="/movies" className="underline">Back to the list</Link>
    </p>
  );
}

function EditForm({ movie }: { movie: Movie }) {
  const navigate = useNavigate();
  // The film page passes on which list it was opened from.
  const { state } = useLocation();
  const from = (state as { from?: string } | null)?.from ?? "/movies";
  const filmPage = `/movie/${movie.key}`;
  const [deleting, setDeleting] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);

  const remove = async () => {
    if (!window.confirm(`Delete "${movie.title}" from the watchlist?`)) return;
    setDeleting(true);
    setDeleteFailed(false);
    try {
      await removeMovie(movie.key);
      navigate(from, { replace: true });
    } catch (e) {
      console.error(e);
      setDeleteFailed(true);
      setDeleting(false);
    }
  };

  return (
    <FilmForm
      heading={movie.type === "tv" ? "Edit show" : "Edit film"}
      submitLabel="Save changes"
      initialValues={toFormValues(movie)}
      cancelTo={{ to: filmPage, state, replace: true }}
      onSubmit={async (values) => {
        await updateMovie(movie.key, toMovieWrite(values));
        navigate(filmPage, { state, replace: true });
      }}
    >
      <div className="flex flex-col items-center gap-1 pt-1">
        <button type="button" onClick={remove} disabled={deleting} className="h-11 cursor-pointer px-4 text-[15px] font-semibold text-play disabled:opacity-60">
          Delete from watchlist
        </button>
        {deleteFailed && (
          <p role="alert" className="text-sm text-play">
            Couldn't delete. Check your connection and try again.
          </p>
        )}
      </div>
    </FilmForm>
  );
}

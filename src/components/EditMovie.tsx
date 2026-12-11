import { useState } from "react";
import { useNavigate } from "react-router";
import { removeMovie, updateMovie } from "../services/movies";
import type { Movie } from "../types";
import MovieForm from "./form/MovieForm";
import { toFormValues, toMovieWrite } from "./form/movieFormValues";

export default function EditMovie({ movie }: { movie: Movie }) {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setSaving(true);
    setError(null);
    try {
      await action();
      navigate("/movies");
    } catch (e) {
      console.error(e);
      setError("Couldn't save. Check your connection and try again.");
      setSaving(false);
    }
  };

  return (
    <div className="submit-form">
      <MovieForm
        initialValues={toFormValues(movie)}
        renderActions={(values) => (
          <>
            <div className="mt-4">
              <button
                className="badge badge-danger mr-2"
                disabled={saving}
                onClick={() => {
                  if (window.confirm(`Delete "${movie.title}" from the watchlist?`)) {
                    run(() => removeMovie(movie.key));
                  }
                }}
              >
                Delete
              </button>
              <button
                type="submit"
                className="badge badge-success"
                disabled={saving || !values.title.trim()}
                onClick={() => run(() => updateMovie(movie.key, toMovieWrite(values)))}
              >
                Update
              </button>
            </div>
            {error && <div className="mt-3" role="alert">{error}</div>}
          </>
        )}
      />
    </div>
  );
}

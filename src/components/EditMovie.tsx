import { useState } from "react";
import { useNavigate } from "react-router";
import { removeMovie, updateMovie } from "../services/movies";
import type { Movie } from "../types";
import MovieForm from "./form/MovieForm";
import Button from "./ui/Button";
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
    <div>
      <MovieForm
        initialValues={toFormValues(movie)}
        renderActions={(values) => (
          <>
            <div className="mt-6">
              <Button
                variant="danger"
                className="mx-[5px]"
                disabled={saving}
                onClick={() => {
                  if (window.confirm(`Delete "${movie.title}" from the watchlist?`)) {
                    run(() => removeMovie(movie.key));
                  }
                }}
              >
                Delete
              </Button>
              <Button
                variant="success"
                className="mx-[5px]"
                disabled={saving || !values.title.trim()}
                onClick={() => run(() => updateMovie(movie.key, toMovieWrite(values)))}
              >
                Update
              </Button>
            </div>
            {error && <div className="mt-4" role="alert">{error}</div>}
          </>
        )}
      />
    </div>
  );
}

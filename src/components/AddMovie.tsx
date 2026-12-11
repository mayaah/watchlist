import { useState } from "react";
import { createMovie } from "../services/movies";
import MovieForm from "./form/MovieForm";
import { toFormValues, toMovieInput } from "./form/movieFormValues";

export default function AddMovie() {
  // Bumping the key remounts the form, which resets it for the next title.
  const [formKey, setFormKey] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (submitted) {
    return (
      <div className="submit-form">
        <h4>You submitted successfully!</h4>
        <button
          className="badge"
          onClick={() => {
            setSubmitted(false);
            setFormKey((key) => key + 1);
          }}
        >
          Add
        </button>
      </div>
    );
  }

  return (
    <div className="submit-form">
      <MovieForm
        key={formKey}
        initialValues={toFormValues()}
        renderActions={(values) => (
          <>
            <button
              onClick={async () => {
                setSaving(true);
                setError(null);
                try {
                  await createMovie(toMovieInput(values));
                  setSubmitted(true);
                } catch (e) {
                  console.error(e);
                  setError("Couldn't save. Check your connection and try again.");
                } finally {
                  setSaving(false);
                }
              }}
              className="badge mt-4"
              // Don't save blank entries (e.g. Submit pressed before picking a result).
              disabled={saving || !values.title.trim()}
            >
              Submit
            </button>
            {error && <div className="mt-3" role="alert">{error}</div>}
          </>
        )}
      />
    </div>
  );
}

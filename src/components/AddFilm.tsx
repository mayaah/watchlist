import { useNavigate } from "react-router";
import { useMediaType } from "../hooks/useMediaType";
import { createMovie } from "../services/movies";
import FilmForm from "./form/FilmForm";
import { toFormValues, toMovieInput } from "./form/movieFormValues";

/** To watch, showing films or TV. */
const listFor = (type: string) => (type === "tv" ? "/movies?type=tv" : "/movies");

/** Add a film or show (`/add`, or `/add?type=tv` from the TV list). */
export default function AddFilm() {
  const navigate = useNavigate();
  const [type] = useMediaType();

  return (
    <FilmForm
      heading="Add to watchlist"
      submitLabel="Add to watchlist"
      initialValues={toFormValues(undefined, type)}
      cancelTo={{ to: listFor(type) }}
      onSubmit={async (values) => {
        await createMovie(toMovieInput(values));
        navigate(listFor(values.type));
      }}
    />
  );
}

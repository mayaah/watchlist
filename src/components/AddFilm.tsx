import { useNavigate } from "react-router";
import { useMediaType } from "../hooks/useMediaType";
import { useMember } from "../hooks/useMember";
import { useMovies } from "../hooks/useMovies";
import { createMovie } from "../services/movies";
import FilmForm from "./form/FilmForm";
import { toFormValues, toMovieInput } from "./form/movieFormValues";

/** To watch, showing films or TV. */
const listFor = (type: string) => (type === "tv" ? "/movies?type=tv" : "/movies");

/** Add a film or show (`/add`, or `/add?type=tv` from the TV list). */
export default function AddFilm() {
  const navigate = useNavigate();
  const [type] = useMediaType();
  const { person } = useMember();
  const { movies } = useMovies();

  return (
    <FilmForm
      heading="Add to watchlist"
      submitLabel="Add to watchlist"
      initialValues={toFormValues(undefined, type)}
      warnAbout={movies}
      cancelTo={{ to: listFor(type) }}
      onSubmit={async (values) => {
        await createMovie({ ...toMovieInput(values), addedBy: person ?? undefined });
        navigate(listFor(values.type));
      }}
    />
  );
}

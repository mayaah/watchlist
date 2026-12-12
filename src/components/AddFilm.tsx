import { useNavigate, useSearchParams } from "react-router";
import { useListView } from "../hooks/useListView";
import { useMember } from "../hooks/useMember";
import { useMovies } from "../hooks/useMovies";
import { createMovie } from "../services/movies";
import FilmForm from "./form/FilmForm";
import { toFormValues, toMovieInput } from "./form/movieFormValues";

/** Add a film or show (`/add`, or `/add?type=tv` when the list shows TV only). */
export default function AddFilm() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const type = params.get("type") === "tv" ? "tv" : "movie";
  const [view, setView] = useListView();
  const { person } = useMember();
  const { movies } = useMovies();

  return (
    <FilmForm
      heading="Add to watchlist"
      submitLabel="Add to watchlist"
      initialValues={toFormValues(undefined, type)}
      warnAbout={movies}
      cancelTo={{ to: "/movies" }}
      onSubmit={async (values) => {
        await createMovie({ ...toMovieInput(values), addedBy: person ?? undefined });
        if (view !== "all") setView(values.type); // so the list shows what was just added
        navigate("/movies");
      }}
    />
  );
}

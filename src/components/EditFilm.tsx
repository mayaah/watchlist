import { useParams } from "react-router";
import { useMovie } from "../hooks/useMovie";
import EditMovie from "./EditMovie";

/** The edit form on its own page (`/movie/:id/edit`). */
export default function EditFilm() {
  const { id } = useParams<{ id: string }>();
  const { movie, loading } = useMovie(id);

  if (movie) return <EditMovie key={movie.key} movie={movie} />;
  return loading ? null : <div className="my-6">This title isn't on the watchlist (anymore).</div>;
}

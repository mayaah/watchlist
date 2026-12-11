import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faList, faPlus, faRandom } from "@fortawesome/free-solid-svg-icons";
import { Link, Outlet, Route, Routes, useNavigate } from "react-router";
import AddMovie from "./components/AddMovie";
import Movie from "./components/Movie";
import ToWatch from "./components/ToWatch";
import Watched from "./components/Watched";
import { useMovies } from "./hooks/useMovies";
import { pickRandomUnwatched } from "./utils/pickRandomUnwatched";

/**
 * The pre-redesign look (gradient, icon nav), kept for the film and Add/Edit
 * pages until they're redesigned too.
 */
function LegacyLayout() {
  const { movies } = useMovies();
  const navigate = useNavigate();

  // Pick from the current list at click time, so it's never stale and never
  // includes titles that have been marked as watched.
  const goToRandomMovie = () => {
    const pick = pickRandomUnwatched(movies);
    if (pick) navigate(`/movie/${pick.key}`);
  };

  return (
    <div>
      <nav className="flex py-2" aria-label="Main">
        <ul className="ml-auto mr-4 flex">
          <li>
            <Link to="/movies" className="block p-2" aria-label="Watchlist">
              <FontAwesomeIcon icon={faList} size="lg" inverse />
            </Link>
          </li>
          <li>
            <Link to="/add" className="block p-2" aria-label="Add a title">
              <FontAwesomeIcon icon={faPlus} size="lg" inverse />
            </Link>
          </li>
          <li>
            <button
              type="button"
              className="block cursor-pointer p-2"
              onClick={goToRandomMovie}
              aria-label="Random unwatched title"
            >
              <FontAwesomeIcon icon={faRandom} size="lg" inverse />
            </button>
          </li>
        </ul>
      </nav>

      <div className="page-container mt-4">
        <Link to="/movies">
          <h1 className="text-center">WATCHLIST</h1>
        </Link>
        <Outlet />
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<ToWatch />} />
      <Route path="/movies" element={<ToWatch />} />
      <Route path="/watched" element={<Watched />} />
      <Route element={<LegacyLayout />}>
        <Route path="/add" element={<AddMovie />} />
        <Route path="/movie/:id" element={<Movie />} />
      </Route>
    </Routes>
  );
}

export default App;

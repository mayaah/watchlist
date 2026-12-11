import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faList, faPlus, faRandom } from "@fortawesome/free-solid-svg-icons";
import { Link, Route, Routes, useNavigate } from "react-router";
import "bootstrap/dist/css/bootstrap.min.css";
import AddMovie from "./components/AddMovie";
import Movie from "./components/Movie";
import MoviesList from "./components/MoviesList";
import { useMovies } from "./hooks/useMovies";
import { pickRandomUnwatched } from "./utils/pickRandomUnwatched";

function App() {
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
      <nav className="navbar navbar-expand" aria-label="Main">
        <ul className="navbar-nav ms-auto me-3">
          <li className="nav-item">
            <Link to="/movies" className="nav-link" aria-label="Watchlist">
              <FontAwesomeIcon icon={faList} size="lg" inverse />
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/add" className="nav-link" aria-label="Add a title">
              <FontAwesomeIcon icon={faPlus} size="lg" inverse />
            </Link>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className="nav-link nav-link-button"
              onClick={goToRandomMovie}
              aria-label="Random unwatched title"
            >
              <FontAwesomeIcon icon={faRandom} size="lg" inverse />
            </button>
          </li>
        </ul>
      </nav>

      <div className="container mt-3">
        <Link to="/movies">
          <h1 style={{ textAlign: "center" }}>WATCHLIST</h1>
        </Link>
        <Routes>
          <Route path="/" element={<MoviesList />} />
          <Route path="/movies" element={<MoviesList />} />
          <Route path="/add" element={<AddMovie />} />
          <Route path="/movie/:id" element={<Movie />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;

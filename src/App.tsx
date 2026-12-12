import { Route, Routes } from "react-router";
import AddFilm from "./components/AddFilm";
import EditFilm from "./components/EditFilm";
import FilmPage from "./components/FilmPage";
import ToWatch from "./components/ToWatch";
import Watched from "./components/Watched";

function App() {
  return (
    <Routes>
      <Route path="/" element={<ToWatch />} />
      <Route path="/movies" element={<ToWatch />} />
      <Route path="/watched" element={<Watched />} />
      <Route path="/add" element={<AddFilm />} />
      <Route path="/movie/:id" element={<FilmPage />} />
      <Route path="/movie/:id/edit" element={<EditFilm />} />
    </Routes>
  );
}

export default App;

import { Route, Routes } from "react-router";
import AddFilm from "./components/AddFilm";
import EditFilm from "./components/EditFilm";
import FilmPage from "./components/FilmPage";
import MemberProvider from "./components/member/MemberProvider";
import RequireMember from "./components/member/RequireMember";
import OurServices from "./components/OurServices";
import ToWatch from "./components/ToWatch";
import Watched from "./components/Watched";

function App() {
  return (
    <MemberProvider>
      <Routes>
        <Route path="/" element={<ToWatch />} />
        <Route path="/movies" element={<ToWatch />} />
        <Route path="/watched" element={<Watched />} />
        <Route path="/movie/:id" element={<FilmPage />} />
        <Route element={<RequireMember />}>
          <Route path="/add" element={<AddFilm />} />
          <Route path="/movie/:id/edit" element={<EditFilm />} />
          <Route path="/services" element={<OurServices />} />
        </Route>
      </Routes>
    </MemberProvider>
  );
}

export default App;

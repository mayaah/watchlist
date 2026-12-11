import React, { useState, useEffect } from "react";
import { useMovies } from "../hooks/useMovies";
import MovieTile from "./MovieTile";

const MoviesList = () => {
  const { movies } = useMovies();
  const [actualMovies, setActualMovies] = useState([]);
  const [filterLessThanTwoHours, setFilterLessThanTwoHours] = useState(false);
  const [tvShows, setTvShows] = useState([]);
  const [watched, setWatched] = useState([]);

  const TYPES = {
    MOVIE: "movie",
    TV: "tv",
  }
  const handleChange=()=>{
   setFilterLessThanTwoHours(!filterLessThanTwoHours)
  }

  useEffect(() => {
    let filteredMovies = movies;
    if (filterLessThanTwoHours) {
      filteredMovies = movies.filter((movie) => {
        return movie.runtime < 120
      })
    }

    setActualMovies(filteredMovies.filter((movie) => {
      return movie.type == TYPES.MOVIE && movie.watchedDate === undefined
    }))

    setTvShows(filteredMovies.filter((movie) => {
      return movie.type == TYPES.TV && movie.watchedDate === undefined
    }))

    setWatched(filteredMovies.filter((movie) => {
      return movie.watchedDate !== undefined
    }))
  }, [movies, filterLessThanTwoHours]);

  return (
    <div style={{marginBottom: "75px"}}>
      <div class="form-check form-switch">
        <input
          class="form-check-input"
          type="checkbox"
          id="filterLessThanTwoHours"
          checked={filterLessThanTwoHours}
          value={filterLessThanTwoHours}
          onChange={handleChange}
        />
        <label class="form-check-label" for="filterLessThanTwoHours">Less Than Two Hours</label>
      </div>

      <MovieTile headerTitle="MOVIES" movies={actualMovies} />

      <MovieTile headerTitle="TV" movies={tvShows} />

      <MovieTile headerTitle="WATCHED" movies={watched} />
     </div>
  );
};

export default MoviesList;

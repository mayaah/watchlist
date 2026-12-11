import React, { useState, useEffect } from "react";
import { useMovie } from "../hooks/useMovie";
import { updateMovie } from "../services/movies";
import { getGenreNames, getLanguageNames } from "../services/tmdb";
import { useParams } from 'react-router';
import EditMovie from './EditMovie';
import whiteBlueEye from '../assets/white-blue-eye.png';
import whitePinkEye from '../assets/white-pink-eye.png';

const Movie = () => {
  const params = useParams();
  const { movie, loading: isLoading } = useMovie(params.id);
  const [isEditing, setIsEditing] = useState(false);
  const [languageMap, setLanguageMap] = useState({});
  const [movieGenres, setMovieGenres] = useState({});
  const [tvGenres, setTvGenres] = useState({});

  const TYPES = {
    MOVIE: "movie",
    TV: "tv",
  }

  useEffect(() => {
    window.scrollTo(0, 0);

    // Name lookups for the details line; these are cached after the first visit.
    getLanguageNames().then(setLanguageMap).catch(console.error);
    getGenreNames(TYPES.MOVIE).then(setMovieGenres).catch(console.error);
    getGenreNames(TYPES.TV).then(setTvGenres).catch(console.error);
  }, [params.id]);

  const updateWatched = () => {
    // The live subscription picks up the change, so no local state to update.
    updateMovie(movie.key, { watchedDate: Date.now() }).catch(console.error);
  };

  const timeConvert = (number) => {
    const hours = (number / 60);
    const rhours = Math.floor(hours);
    const minutes = (hours - rhours) * 60;
    const rminutes = Math.round(minutes);
    return rhours + "h " + rminutes + " m"
  };

  const displayGenres = (movie) => {
    let genres = movieGenres;
    if (movie.type == TYPES.TV) {
      genres = tvGenres;
    }
    return movie.genres.map((genreCode) => {
      return genres[genreCode]
    }).join(", ")
  };

  const setUpEditing = () => {
    setIsEditing(true);
  };

  if (!isLoading && !movie) {
    return <div className="mt-4 mb-4">This title isn't on the watchlist (anymore).</div>;
  }

  return (
    <div style={{marginBottom: "75px"}}>
      {isEditing ? (
        <div className="edit-form">
          <EditMovie movie={movie} isNew={false} />
        </div>
      ) : (
        <>
          {!isLoading && (
            <>
              <div className="mb-4 mt-4" style={{display: "flex", justifyContent: "end"}}>
                <button
                      className="badge badge-primary mr-2"
                      onClick={() => setUpEditing()}
                    >
                      Edit
                  </button>
                {movie.watchedDate === undefined ? (
                  <button
                    className="badge badge-primary mr-2"
                    onClick={() => updateWatched()}
                  >
                    Mark as Watched
                  </button>
                ) : (
                  <div>Date Watched: {Date(movie.watchedDate*1000)}</div>
                )}
              </div>
              <div className="movie-container">
              <img className="img-fluid mb-4" src={movie.fullPosterUrl}/>
              <div className="watched-icons">
                {movie.samHasSeen && <img className="img-fluid" src={whiteBlueEye} />}
                {movie.mayaHasSeen && <img className="img-fluid" src={whitePinkEye} />}
              </div>
              <h5 className="mb-4">
                {movie.title} ({movie.year}) &#x2022; {displayGenres(movie)} &#x2022; {timeConvert(movie.runtime)} &#x2022;  {languageMap[movie.language]}
                </h5>
              <div className="mb-4">{movie.description}</div>
              {movie.notes && <div className="mb-4">Notes: {movie.notes}</div>}
              <div className="video-wrapper">
                <iframe width="560" height="349" src={movie.trailerUrl}>
                </iframe>
              </div>
            </div>
          </>
        )}
        </>
      )}
    </div>
  );
};

export default Movie;

import React, { useState } from "react";
import { createMovie, removeMovie, updateMovie as saveMovieChanges } from "../services/movies";
import {
  getGenres,
  getLanguages,
  getPosterUrl,
  getRuntime,
  getTrailerUrl,
  searchTitles,
} from "../services/tmdb";
import SelectSearch from 'react-select-search';
import { useNavigate } from "react-router";
import 'react-select-search/style.css';
import './style.css';

const TYPES = {
  MOVIE: "movie",
  TV: "tv",
}

// react-select-search loops forever on React 19 ("Maximum update depth
// exceeded") unless it gets an `options` prop that keeps the same identity
// between renders. Options are still loaded through getOptions.
const NO_STATIC_OPTIONS = [];

const EditMovie = (props) => {
  const initialMovieState = {
    key: props.movie ? props.movie.key : "",
    title: props.movie ? props.movie.title : "",
    description: props.movie ? props.movie.description :"",
    type: props.movie ? props.movie.type : TYPES.MOVIE,
    genres: props.movie ? props.movie.genres : [],
    year: props.movie ? props.movie.year : "",
    samHasSeen: props.movie ? props.movie.samHasSeen : false,
    mayaHasSeen: props.movie ? props.movie.mayaHasSeen : false,
    fullPosterUrl: props.movie ? props.movie.fullPosterUrl : "",
    trailerUrl: props.movie ? props.movie.trailerUrl : "",
    notes: props.movie ? props.movie.notes : "",
    language: props.movie ? props.movie.language : "",
    runtime: props.movie ? props.movie.runtime : [],
  };
  const [movie, setMovie] = useState(initialMovieState);
  const [type, setType] = useState(TYPES.MOVIE)
  const [submitted, setSubmitted] = useState(false);
  const [movieSearchResults, setMovieSearchResults] = useState([]);

  const navigate = useNavigate();

  const handleInputChange = event => {
    const { name, value } = event.target;
    setMovie({ ...movie, [name]: value });
  };

  const handleCheckboxChange = event => {
    const { name, checked } = event.target;
    setMovie({ ...movie, [name]: checked });
  };


  const getOptions = async (query) => {
    const results = await searchTitles(type, query);
    setMovieSearchResults(results);
    return results.map(({ id, title, year }) => ({
      value: id,
      name: year ? `${title} (${year})` : title,
    }));
  };

  const getGenreOptions = async () => {
    const genres = await getGenres(TYPES.MOVIE);
    return genres.map(({ id, name }) => ({ value: id, name }));
  };

  const getLanguageOptions = async () => {
    const languages = await getLanguages();
    return languages.map(({ iso_639_1, english_name }) => ({
      value: iso_639_1,
      name: english_name,
    }));
  };

  const onMovieSelect = async (movieId) => {
    const selected = movieSearchResults.find((result) => result.id === Number(movieId));
    if (!selected) return;

    // Each lookup is optional: a title with no trailer or runtime on TMDB
    // still fills in everything else.
    const [runtime, trailerUrl, posterUrl] = await Promise.all([
      getRuntime(type, selected.id).catch(() => undefined),
      getTrailerUrl(type, selected.id).catch(() => undefined),
      getPosterUrl(selected.posterPath).catch(() => undefined),
    ]);

    // Firebase rejects undefined values, so missing ones are saved as "".
    setMovie((current) => ({
      ...current,
      title: selected.title,
      description: selected.overview,
      genres: selected.genreIds,
      language: selected.language,
      year: selected.year ?? "",
      runtime: runtime ?? "",
      fullPosterUrl: posterUrl ?? "",
      trailerUrl: trailerUrl ?? "",
    }));
  };

  const onGenreSelect = (genres) => {
    setMovie({...movie, genres: genres})
  }

  const onLanguageSelect = (language) => {
    setMovie({...movie, language: language})
  }

  const saveMovie= () => {
    // Don't save blank entries (e.g. Submit pressed before picking a result).
    if (!movie.title || !movie.title.trim()) {
      return;
    }

    const data = {
      type: type,
      title: movie.title,
      description: movie.description,
      genres: movie.genres,
      language: movie.language,
      year: movie.year,
      runtime: movie.runtime,
      fullPosterUrl: movie.fullPosterUrl,
      trailerUrl: movie.trailerUrl,
      samHasSeen: movie.samHasSeen,
      mayaHasSeen: movie.mayaHasSeen,
      notes: movie.notes,
    };

    createMovie(data)
      .then(() => {
        setSubmitted(true);
      })
      .catch(e => {
        console.log(e);
      });
  };

  const newMovie= () => {
    setMovie(initialMovieState);
    setSubmitted(false);
  };

  const updateMovie = () => {
    const data = {
      type: movie.type,
      title: movie.title,
      description: movie.description,
      genres: movie.genres,
      language: movie.language,
      year: movie.year,
      runtime: movie.runtime,
      fullPosterUrl: movie.fullPosterUrl,
      trailerUrl: movie.trailerUrl,
      samHasSeen: movie.samHasSeen,
      mayaHasSeen: movie.mayaHasSeen,
      notes: movie.notes,
    };

    saveMovieChanges(movie.key, data)
      .then(() => {
        return navigate("/movies");
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const deleteMovie = () => {
    removeMovie(movie.key)
      .then(() => {
        return navigate("/movies");
      })
      .catch((e) => {
        console.log(e);
      });
  };


  return (
    <div className="submit-form">
      {submitted ? (
        <div>
          <h4>You submitted successfully!</h4>
          <button className="badge" onClick={newMovie}>
            Add
          </button>
        </div>
      ) : (
        <div className="mb-4" style={{ fontSize: "17px", textTransform: "capitalize"}}>
          <div className="form-group mb-3">
            <label className="me-3">
              <input
                className="me-2"
                type="radio"
                value={TYPES.MOVIE}
                checked={type === TYPES.MOVIE}
                name="type"
                onChange={() => setType(TYPES.MOVIE)}
              />
              Movie
            </label>
            <label>
              <input
                className="me-2"
                type="radio"
                value={TYPES.TV}
                checked={type === TYPES.TV}
                name="type"
                onChange={() => setType(TYPES.TV)}
              />
              TV
            </label>
          </div>
          <SelectSearch
            options={NO_STATIC_OPTIONS}
            getOptions={getOptions} 
            search={true}
            name="language" 
            placeholder={type === TYPES.MOVIE ? 'Search for a movie' : 'Search for a TV show'}
            onChange={onMovieSelect}
          />
          <div className="form-group mt-4 mb-3">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              className="form-control"
              id="title"
              required
              value={movie.title}
              onChange={handleInputChange}
              name="title"
            />
          </div>
          <div className="form-group mb-3">
            <label htmlFor="year">Year</label>
            <input
              type="text"
              className="form-control"
              id="year"
              value={movie.year}
              onChange={handleInputChange}
              name="year"
            />
          </div>
          <div className="form-group mb-3">
            <label htmlFor="description">Description</label>
            <textarea
              type="text"
              className="form-control"
              id="description"
              required
              value={movie.description}
              onChange={handleInputChange}
              name="description"
            />
          </div>
          <div className="form-group mb-3">
            <label htmlFor="genres">Genres</label>
            <SelectSearch
              options={NO_STATIC_OPTIONS}
              value={movie.genres}
              getOptions={getGenreOptions} 
              search={true}
              name="language"
              multiple
              placeholder={"Search for genres"}
              onChange={onGenreSelect}
            />
          </div>
          <div className="form-group mb-3">
            <label htmlFor="language">Language</label>
            <SelectSearch
              options={NO_STATIC_OPTIONS}
              value={movie.language}
              getOptions={getLanguageOptions} 
              search={true}
              name="language"
              placeholder={"Search for languages"}
              onChange={onLanguageSelect}
            />
          </div>
          <div className="form-group mb-3">
            <label htmlFor="runtime">{type == TYPES.MOVIE ? "Runtime" : "Average Episode Run Time"}</label>
            <input
              type="number"
              className="form-control"
              id="runtime"
              value={movie.runtime}
              onChange={handleInputChange}
              name="runtime"
            />
          </div>
          <div className="form-group mb-3">
            <label className="me-3">
              <input
                className="me-2"
                type="checkbox"
                checked={movie.samHasSeen}
                value={movie.samHasSeen}
                name="samHasSeen"
                onChange={handleCheckboxChange}
              />
              Sam Has Seen
            </label>
            <label>
              <input
                className="me-2"
                type="checkbox"
                checked={movie.mayaHasSeen}
                value={movie.mayaHasSeen}
                name="mayaHasSeen"
                onChange={handleCheckboxChange}
              />
              Maya Has Seen
            </label>
          </div>
          <div className="form-group mb-3">
            <label htmlFor="poster-url">Poster URL</label>
            <input
              type="text"
              className="form-control"
              id="posterUrl"
              value={movie.fullPosterUrl}
              onChange={handleInputChange}
              name="fullPosterUrl"
            />
          </div>
          {movie.fullPosterUrl && <img className="mb-3" src={movie.fullPosterUrl} />}

          <div className="form-group mb-3">
            <label htmlFor="trailer-url">Trailer URL</label>
            <input
              type="text"
              className="form-control"
              id="trailerUrl"
              value={movie.trailerUrl}
              onChange={handleInputChange}
              name="trailerUrl"
            />
          </div>
          <iframe className="mb-3" width="420" height="315"
            src={movie.trailerUrl}>
          </iframe>

          <div className="form-group">
            <label htmlFor="notes">Notes</label>
            <textarea
              type="text"
              className="form-control"
              id="notes"
              required
              value={movie.notes}
              onChange={handleInputChange}
              name="notes"
            />
          </div>
          {props.isNew ? (
            <button
              onClick={saveMovie}
              className="badge mt-4"
              disabled={!movie.title || !movie.title.trim()}
            >
              Submit
            </button>
          ) : (
            <div className="mt-4">
              <button className="badge badge-danger mr-2" onClick={deleteMovie}>
                Delete
              </button>

              <button
                type="submit"
                className="badge badge-success"
                onClick={updateMovie}
              >
                Update
              </button>
            </div>
          )}
          
        </div>
      )}
    </div>
  );
};

export default EditMovie;

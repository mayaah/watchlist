import React, { useState, useEffect } from "react";
import MovieDataService from "../services/MovieService";
import { TMDB_API_BASE, TMDB_API_KEY } from "../config";
import SelectSearch from 'react-select-search';
import { useNavigate } from "react-router";
import 'react-select-search/style.css';
import './style.css';

const TYPES = {
  MOVIE: "movie",
  TV: "tv",
}

const baseSearchUrl = `${TMDB_API_BASE}/search/`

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
  const [imageBaseUrl, setImageBaseUrl] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    getConfiguration()
      .then((data => setImageBaseUrl(data.images.base_url)));
  }, []);

  const getConfiguration = () => fetch(`${TMDB_API_BASE}/configuration?api_key=${TMDB_API_KEY}`)
      .then(res=>res.json());

  const handleInputChange = event => {
    const { name, value } = event.target;
    setMovie({ ...movie, [name]: value });
  };

  const handleCheckboxChange = event => {
    const { name, checked } = event.target;
    setMovie({ ...movie, [name]: checked });
  };


  const getOptions = query => {
    if (type == TYPES.MOVIE) {
      return getMovieOptions(query);
    } else if (type == TYPES.TV) {
      return getTvOptions(query);
    } 
  }

  const getGenreOptions = () => {
    return new Promise((resolve, reject) => {
      fetch(`${TMDB_API_BASE}/genre/movie/list?api_key=${TMDB_API_KEY}&language=en-US&page=1`)
        .then(response => response.json())
        .then(data => {
            resolve(data.genres.map(
              ({ id, name  }) => (
                { value: id, name: name }
              ) 
            ))
        })
        .catch(reject);
    });
  }

   const getLanguageOptions = () => {
    return new Promise((resolve, reject) => {
      fetch(`${TMDB_API_BASE}/configuration/languages?api_key=${TMDB_API_KEY}`)
        .then(response => response.json())
        .then(data => {
            resolve(data.map(
              ({ iso_639_1, english_name  }) => (
                { value: iso_639_1, name: english_name }
              ) 
            ))
        })
        .catch(reject);
    });
  }

  const getMovieOptions = query => {
    return new Promise((resolve, reject) => {
      fetch(`${baseSearchUrl}movie?api_key=${TMDB_API_KEY}&language=en-US&query=${query}&page=1`)
        .then(response => response.json())
        .then(data => {
            setMovieSearchResults(data.results);
            resolve(data.results.map(
              ({ id, title, release_date }) => (
                { value: id, name: title + `(${getReleaseYear(release_date)})` }
              )
            ))    
        })
        .catch(reject);
    });
  }

  const getTvOptions = query => {
    return new Promise((resolve, reject) => {
      fetch(`${baseSearchUrl}tv?api_key=${TMDB_API_KEY}&language=en-US&query=${query}&page=1`)
        .then(response => response.json())
        .then(data => {
            setMovieSearchResults(data.results);
            resolve(data.results.map(
              ({ id, name, first_air_date }) => (
                { value: id, name: name + `(${getReleaseYear(first_air_date)})` }
              )
            ))
        })
        .catch(reject);
    });
  }

  const getMovie = (id) => {
    return fetch(`${TMDB_API_BASE}/movie/${id}?api_key=${TMDB_API_KEY}&language=en-US`)
      .then(res=>res.json());
  };

  const getTvShow = (id) => {
    return fetch(`${TMDB_API_BASE}/tv/${id}?api_key=${TMDB_API_KEY}&language=en-US`)
      .then(res=>res.json());
  };

  const getMovieTrailer = (id) => {
    return fetch(`${TMDB_API_BASE}/movie/${id}/videos?api_key=${TMDB_API_KEY}&language=en-US`)
      .then(res=>res.json());
    };

  const getTvTrailer = (id) => {
    return fetch(`${TMDB_API_BASE}/tv/${id}/videos?api_key=${TMDB_API_KEY}&language=en-US`)
      .then(res=>res.json());
  };

  const average = array => array.reduce((a, b) => a + b) / array.length;

  const onMovieSelect = (movieId) => {
    const selectedMovie = movieSearchResults.find(movie => movie.id == movieId)
    if (type == TYPES.MOVIE) {
      getMovie(selectedMovie.id).then(fullMovieData => {
        getMovieTrailer(selectedMovie.id).then(movieTrailerData => {
          setMovie({
            ...movie,
            title: selectedMovie.title,
            description: selectedMovie.overview,
            genres: selectedMovie.genre_ids,
            language: selectedMovie.original_language,
            year: getReleaseYear(selectedMovie.release_date),
            runtime: fullMovieData.runtime,
            fullPosterUrl: `${imageBaseUrl}w500${selectedMovie.poster_path}`,
            trailerUrl: `https://www.youtube.com/embed/${movieTrailerData.results.filter(result => result.site == "YouTube")[0].key}`, 
          })
        });
      })
      
    } else if (type == TYPES.TV) {
      getTvShow(selectedMovie.id).then(fullTvData => {
        getTvTrailer(selectedMovie.id).then(tvTrailerData => {
          setMovie({
            ...movie,
            title: selectedMovie.name,
            description: selectedMovie.overview,
            genres: selectedMovie.genre_ids,
            language: selectedMovie.original_language,
            year: getReleaseYear(selectedMovie.first_air_date),
            runtime: average(fullTvData.episode_run_time),
            fullPosterUrl: `${imageBaseUrl}w500${selectedMovie.poster_path}`,
            trailerUrl: `https://www.youtube.com/embed/${tvTrailerData.results.filter(result => result.site == "YouTube")[0].key}`, 
          })
        });
      })
    }
  }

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

    MovieDataService.create(data)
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

  const getReleaseYear = date => {
    if(date&&date.includes('-')){
      return `${date.split('-')[0]}`
     }
  }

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

    MovieDataService.update(movie.key, data)
      .then(() => {
        return navigate("/movies");
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const deleteMovie = () => {
    MovieDataService.remove(movie.key)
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

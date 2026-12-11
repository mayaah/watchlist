import {Link} from 'react-router-dom';
import whiteBlueEye from '../assets/white-blue-eye.png';
import whitePinkEye from '../assets/white-pink-eye.png';


const MovieTile = (props) => {
  return (
    <>
      {props.movies.length > 0 && (
        <div className="container" style={{maxWidth: "700px", marginBottom: "40px"}}>
          <h4>{props.headerTitle}</h4>
          <div className="row g-4">
            {props.movies.map((movie, index) => (
              <div className="col-sm-4 col-4" key={index}>
                <Link to={"/movie/" + movie.key}>
                  {movie.fullPosterUrl ? (
                    <img className="img-fluid" style={{ display: "block", margin: "0 auto", width: "200px"}} src={movie.fullPosterUrl} alt={movie.title}/>
                  ) : (
                    <div className="poster-placeholder">
                      <span>{movie.title || "Untitled"}</span>
                    </div>
                  )}
                </Link>
                <div className="watched-icons">
                  {movie.samHasSeen && <img className="img-fluid" src={whiteBlueEye} />}
                  {movie.mayaHasSeen && <img className="img-fluid" src={whitePinkEye} />}
                </div>
              </div>
            ))}   
          </div>
        </div> 
      )}
    </> 
  );

};

export default MovieTile;
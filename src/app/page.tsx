'use client';

import React, { useState, useEffect } from 'react';
import UniversalSearchBar from '@/components/UniversalSearchBar';
import MovieCard from '@/components/MovieCard';
import ActorCard from '@/components/ActorCard';
import GenreFilter from '@/components/GenreFilter';

interface Movie {
  id: number;
  title: string;
  poster_url?: string;
  poster_path?: string;
  release_date?: string;
  rating?: number;
  overview?: string;
  vote_average?: number;
  genres?: { id: number; name: string }[];
}

interface Actor {
  id: number;
  name: string;
  profile_path?: string;
  place_of_birth?: string;
  popularity?: number;
  biography?: string;
}

interface SearchResults {
  movies: Movie[];
  actors: Actor[];
}

export default function Home() {
  const [searchResults, setSearchResults] = useState<SearchResults>({ movies: [], actors: [] });
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [recentActors, setRecentActors] = useState<Actor[]>([]);
  const [filteredMovies, setFilteredMovies] = useState<Movie[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [currentQuery, setCurrentQuery] = useState('');

  // Fetch popular content on page load
  useEffect(() => {
    const fetchPopularContent = async () => {
      try {
        // Try both endpoints to see which gives us movies with genre information
        const [moviesRes, popularRes, actorsRes] = await Promise.all([
          fetch('http://localhost:3000/api/movies?limit=20'),
          fetch('http://localhost:3000/api/movies/popular?limit=20'),
          fetch('http://localhost:3000/api/actors?limit=16&page=1')
        ]);

        const moviesData = await moviesRes.json();
        const popularData = await popularRes.json();
        const actorsData = await actorsRes.json();

        console.log('Regular movies data:', moviesData);
        console.log('Popular movies data:', popularData);
        console.log('Actors data:', actorsData);

        // Handle movies response (could be array or paginated)
        let movies = [];
        
        // Try popular movies first
        if (Array.isArray(popularData)) {
          movies = popularData;
        } else if (popularData.data && Array.isArray(popularData.data)) {
          movies = popularData.data;
        }
        
        // If popular doesn't have genres, try regular movies
        if (movies.length === 0 || !movies[0]?.genres) {
          if (Array.isArray(moviesData)) {
            movies = moviesData;
          } else if (moviesData.data && Array.isArray(moviesData.data)) {
            movies = moviesData.data;
          }
        }

        setPopularMovies(movies);
        setFilteredMovies(movies);
        
        // Handle different response structures
        let actors = [];
        if (Array.isArray(actorsData)) {
          actors = actorsData;
        } else if (actorsData.data && Array.isArray(actorsData.data)) {
          actors = actorsData.data;
        } else if (actorsData.actors && Array.isArray(actorsData.actors)) {
          actors = actorsData.actors;
        }
        
        setRecentActors(actors);
      } catch (error) {
        console.error('Error fetching popular content:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPopularContent();
  }, []);

  // Filter movies by genre
  useEffect(() => {
    console.log('Filtering movies. Selected genre:', selectedGenre);
    console.log('Popular movies:', popularMovies);
    
    if (!selectedGenre || !Array.isArray(popularMovies)) {
      setFilteredMovies(popularMovies);
    } else {
      const filtered = popularMovies.filter(movie => {
        // Check if movie has genres and filter by them
        if (movie.genres && Array.isArray(movie.genres)) {
          return movie.genres.some(genre => {
            // Handle both object and primitive formats
            const movieGenreId = typeof genre === 'object' ? genre.id : genre;
            return movieGenreId?.toString() === selectedGenre;
          });
        }
        return false; // If no genres, don't include in filtered results
      });
      
      console.log('Filtered movies:', filtered);
      setFilteredMovies(filtered);
    }
  }, [selectedGenre, popularMovies]);

  const handleSearchResults = (results: SearchResults, query: string) => {
    setSearchResults(results);
    setCurrentQuery(query);
    // Show search results if there's a query
    const hasQuery = query.trim().length > 0;
    setIsSearching(hasQuery);
  };

  const handleGenreSelect = (genreName: string | null) => {
    setSelectedGenre(genreName);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Universal Search Bar */}
      <UniversalSearchBar onResults={handleSearchResults} />

      <div className="container mx-auto px-4 py-8">
        {isSearching ? (
          /* Search Results */
          <div className="transition-opacity duration-300 ease-in-out">
            <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Search Results</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Movies Results */}
              <div className="min-h-[300px]">
                <h2 className="text-2xl font-semibold text-gray-700 mb-6 flex items-center">
                  🎬 Movies ({Array.isArray(searchResults.movies) ? searchResults.movies.length : 0})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Array.isArray(searchResults.movies) && searchResults.movies.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} />
                  ))}
                </div>
                {(!Array.isArray(searchResults.movies) || searchResults.movies.length === 0) && (
                  <p className="text-gray-500 text-center py-8">No movies found</p>
                )}
              </div>

              {/* Actors Results */}
              <div className="min-h-[300px]">
                <h2 className="text-2xl font-semibold text-gray-700 mb-6 flex items-center">
                  ⭐ Actors ({Array.isArray(searchResults.actors) ? searchResults.actors.length : 0})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Array.isArray(searchResults.actors) && searchResults.actors.map((actor) => (
                    <ActorCard key={actor.id} actor={actor} />
                  ))}
                </div>
                {(!Array.isArray(searchResults.actors) || searchResults.actors.length === 0) && (
                  <p className="text-gray-500 text-center py-8">No actors found</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Homepage Content */
          <div>
            {/* Hero Section */}
            <div className="text-center mb-12">
              <h1 className="text-5xl font-bold text-gray-800 mb-4">
                🎬 ChromaticsAI Movie Database
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Discover movies, explore actors, and dive into the world of cinema with our powerful search engine
              </p>
            </div>

            {/* Popular Movies Section */}
            <section className="mb-12">
              <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">
                🔥 Popular Movies
              </h2>
              
              {/* Genre Filter */}
              <GenreFilter 
                onGenreSelect={handleGenreSelect} 
                selectedGenre={selectedGenre} 
              />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {Array.isArray(filteredMovies) && filteredMovies.slice(0, 8).map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
              
              {Array.isArray(filteredMovies) && filteredMovies.length === 0 && selectedGenre && (
                <p className="text-center text-gray-500 py-8">
                  No movies found for genre &ldquo;{selectedGenre}&rdquo;
                </p>
              )}
              
              {(!Array.isArray(filteredMovies) || filteredMovies.length === 0) && !selectedGenre && (
                <p className="text-center text-gray-500 py-8">
                  No movies available at the moment
                </p>
              )}
            </section>

            {/* Recent Actors Section */}
            <section>
              <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">
                🎭 Recent Actors
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {Array.isArray(recentActors) && recentActors.slice(0, 8).map((actor) => (
                  <ActorCard key={actor.id} actor={actor} />
                ))}
              </div>
              
              {(!Array.isArray(recentActors) || recentActors.length === 0) && (
                <p className="text-center text-gray-500 py-8">
                  No actors available at the moment
                </p>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

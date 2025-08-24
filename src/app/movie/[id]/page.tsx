'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface Movie {
  id: number;
  title: string;
  poster_url?: string;
  poster_path?: string;
  backdrop_url?: string;
  backdrop_path?: string;
  release_date?: string;
  rating?: number;
  vote_average?: number;
  vote_count?: number;
  overview?: string;
  runtime?: number;
  status?: string;
  budget?: number;
  revenue?: number;
  original_language?: string;
  tagline?: string;
  genres?: Genre[];
  actors?: Actor[];
}

interface Genre {
  id: number;
  name: string;
}

interface Actor {
  id: number;
  name: string;
  profile_path?: string;
}

export default function MovieDetail() {
  const params = useParams();
  const router = useRouter();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/movies/${params.id}`);
        if (!response.ok) {
          throw new Error('Movie not found');
        }
        const data = await response.json();
        setMovie(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch movie');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchMovie();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Movie Not Found</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.back()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const posterUrl = movie.poster_url || movie.poster_path || '/placeholder-movie.svg';
  const backdropUrl = movie.backdrop_url || movie.backdrop_path || posterUrl;
  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
  const rating = Number(movie.rating || movie.vote_average || 0);
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : 'N/A';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section with Backdrop */}
      <div 
        className="relative h-96 bg-cover bg-center"
        style={{ backgroundImage: `url(${backdropUrl})` }}
      >
        <div className="absolute inset-0 bg-black/60"></div>
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <img
                src={posterUrl}
                alt={movie.title}
                className="w-64 h-96 object-cover rounded-lg shadow-2xl"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/placeholder-movie.svg';
                }}
              />
              <div className="text-white">
                <h1 className="text-4xl md:text-6xl font-bold mb-4">{movie.title}</h1>
                {movie.tagline && (
                  <p className="text-xl italic mb-4 text-gray-200">{movie.tagline}</p>
                )}
                <div className="flex flex-wrap gap-4 mb-4">
                  <span className="bg-yellow-500 text-black px-3 py-1 rounded-full font-bold">
                    ⭐ {rating.toFixed(1)}
                  </span>
                  <span className="bg-blue-600 px-3 py-1 rounded-full">📅 {releaseYear}</span>
                  <span className="bg-green-600 px-3 py-1 rounded-full">⏱️ {runtime}</span>
                  {movie.vote_count && (
                    <span className="bg-purple-600 px-3 py-1 rounded-full">
                      👥 {movie.vote_count.toLocaleString()} votes
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Navigation */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-2"
          >
            ← Back to Search
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Overview */}
            <section className="bg-white rounded-lg shadow-md p-6 mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Overview</h2>
              <p className="text-gray-700 leading-relaxed">
                {movie.overview || 'No overview available.'}
              </p>
            </section>

            {/* Cast */}
            {movie.actors && movie.actors.length > 0 && (
              <section className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Cast</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {movie.actors.slice(0, 8).map((actor) => (
                    <Link key={actor.id} href={`/actor/${actor.id}`}>
                      <div className="text-center group cursor-pointer bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-all duration-300 hover:shadow-md">
                        <img
                          src={actor.profile_path || '/placeholder-actor.svg'}
                          alt={actor.name}
                          className="w-full h-32 object-cover rounded-lg mb-2 group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = '/placeholder-actor.svg';
                          }}
                        />
                        <p className="text-sm font-semibold text-gray-800 group-hover:text-green-600 transition-colors duration-300 truncate">
                          {actor.name}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Movie Details */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Movie Details</h3>
              <div className="space-y-3">
                <div>
                  <span className="font-semibold text-gray-600">Status:</span>
                  <span className="ml-2 text-gray-800">{movie.status || 'N/A'}</span>
                </div>
                <div>
                  <span className="font-semibold text-gray-600">Language:</span>
                  <span className="ml-2 text-gray-800">{movie.original_language?.toUpperCase() || 'N/A'}</span>
                </div>
                {movie.budget && movie.budget > 0 && (
                  <div>
                    <span className="font-semibold text-gray-600">Budget:</span>
                    <span className="ml-2 text-gray-800">${movie.budget.toLocaleString()}</span>
                  </div>
                )}
                {movie.revenue && movie.revenue > 0 && (
                  <div>
                    <span className="font-semibold text-gray-600">Revenue:</span>
                    <span className="ml-2 text-gray-800">${movie.revenue.toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Genres */}
            {movie.genres && movie.genres.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Genres</h3>
                <div className="flex flex-wrap gap-2">
                  {movie.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

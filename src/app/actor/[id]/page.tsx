'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface Actor {
  id: number;
  name: string;
  biography?: string;
  birth_date?: string;
  death_date?: string;
  place_of_birth?: string;
  profile_path?: string;
  popularity?: number;
  gender?: number;
  movies?: Movie[];
}

interface Movie {
  id: number;
  title: string;
  poster_url?: string;
  poster_path?: string;
  release_date?: string;
  rating?: number;
  vote_average?: number;
}

export default function ActorDetail() {
  const params = useParams();
  const router = useRouter();
  const [actor, setActor] = useState<Actor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchActor = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/actors/${params.id}`);
        if (!response.ok) {
          throw new Error('Actor not found');
        }
        const data = await response.json();
        setActor(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch actor');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchActor();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error || !actor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Actor Not Found</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.back()}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const profileUrl = actor.profile_path || '/placeholder-actor.svg';
  const birthYear = actor.birth_date ? new Date(actor.birth_date).getFullYear() : null;
  const deathYear = actor.death_date ? new Date(actor.death_date).getFullYear() : null;
  const age = birthYear ? (deathYear || new Date().getFullYear()) - birthYear : null;
  const genderText = actor.gender === 1 ? 'Female' : actor.gender === 2 ? 'Male' : 'Not specified';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Navigation */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="text-green-600 hover:text-green-800 font-semibold flex items-center gap-2"
          >
            ← Back to Search
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Actor Profile */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md overflow-hidden sticky top-8">
              <img
                src={profileUrl}
                alt={actor.name}
                className="w-full h-96 object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/placeholder-actor.svg';
                }}
              />
              <div className="p-6">
                <h1 className="text-2xl font-bold text-gray-800 mb-4">{actor.name}</h1>
                
                <div className="space-y-3">
                  {actor.popularity && (
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-600">Popularity:</span>
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm font-bold">
                        🔥 {Number(actor.popularity).toFixed(1)}
                      </span>
                    </div>
                  )}
                  
                  <div>
                    <span className="font-semibold text-gray-600">Gender:</span>
                    <span className="ml-2 text-gray-800">{genderText}</span>
                  </div>
                  
                  {actor.place_of_birth && (
                    <div>
                      <span className="font-semibold text-gray-600">Born:</span>
                      <span className="ml-2 text-gray-800">📍 {actor.place_of_birth}</span>
                    </div>
                  )}
                  
                  {birthYear && (
                    <div>
                      <span className="font-semibold text-gray-600">Birth Year:</span>
                      <span className="ml-2 text-gray-800">📅 {birthYear}</span>
                    </div>
                  )}
                  
                  {age && (
                    <div>
                      <span className="font-semibold text-gray-600">Age:</span>
                      <span className="ml-2 text-gray-800">
                        {age} years old {deathYear && '(deceased)'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Biography */}
            {actor.biography && (
              <section className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Biography</h2>
                <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {actor.biography}
                </div>
              </section>
            )}

            {/* Movies */}
            {actor.movies && actor.movies.length > 0 && (
              <section className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">
                  Movies ({actor.movies.length})
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {actor.movies.map((movie) => (
                    <Link key={movie.id} href={`/movie/${movie.id}`}>
                      <div className="group cursor-pointer bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transform hover:scale-105 transition-all duration-300 h-full flex flex-col">
                        <div className="relative">
                          <img
                            src={movie.poster_url || movie.poster_path || '/placeholder-movie.svg'}
                            alt={movie.title}
                            className="w-full h-48 object-cover group-hover:brightness-110 transition-all duration-300"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = '/placeholder-movie.svg';
                            }}
                          />
                        </div>
                        <div className="p-3 flex-1 flex flex-col justify-between">
                          <h3 className="text-sm font-semibold text-gray-800 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
                            {movie.title}
                          </h3>
                          <div className="space-y-1">
                            {movie.release_date && (
                              <p className="text-xs text-gray-600">
                                📅 {new Date(movie.release_date).getFullYear()}
                              </p>
                            )}
                            {(movie.rating || movie.vote_average) && (
                              <p className="text-xs text-yellow-600 font-semibold">
                                ⭐ {Number(movie.rating || movie.vote_average || 0).toFixed(1)}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* No movies message */}
            {(!actor.movies || actor.movies.length === 0) && (
              <section className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Movies</h2>
                <p className="text-gray-600">No movies found for this actor.</p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

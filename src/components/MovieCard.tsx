'use client';

import React from 'react';
import Link from 'next/link';

interface Movie {
  id: number;
  title: string;
  poster_url?: string;
  poster_path?: string;
  release_date?: string;
  rating?: number;
  overview?: string;
  vote_average?: number;
}

interface Props {
  movie: Movie;
}

export default function MovieCard({ movie }: Props) {
  const posterUrl = movie.poster_url || movie.poster_path || '/placeholder-movie.svg';
  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
  const rating = Number(movie.rating || movie.vote_average || 0);

  return (
    <Link href={`/movie/${movie.id}`}>
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transform hover:scale-105 transition-all duration-300 cursor-pointer group">
        <div className="relative">
          <img 
            src={posterUrl} 
            alt={movie.title} 
            className="w-full h-64 object-cover group-hover:brightness-110 transition-all duration-300"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = '/placeholder-movie.svg';
            }}
          />
          <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded-full text-sm font-bold">
            ⭐ {rating.toFixed(1)}
          </div>
        </div>
        <div className="p-4">
          <h4 className="font-bold text-lg mb-2 text-gray-800 truncate group-hover:text-blue-600 transition-colors">
            {movie.title}
          </h4>
          <p className="text-sm text-gray-600 mb-2">📅 {releaseYear}</p>
          {movie.overview && (
            <p className="text-sm text-gray-700 line-clamp-3">
              {movie.overview.substring(0, 100)}...
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

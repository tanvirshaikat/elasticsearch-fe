'use client';

import React, { useState, useEffect } from 'react';

interface Genre {
  id: number;
  name: string;
  description?: string;
  movies: Array<{
    id: number;
    title: string;
    // ... other movie properties
  }>;
}

interface Props {
  onGenreSelect: (genreName: string | null) => void;
  selectedGenre: string | null;
}

export default function GenreFilter({ onGenreSelect, selectedGenre }: Props) {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/genres');
        const data = await response.json();
        console.log('Genres data:', data); // Debug log
        setGenres(data || []);
      } catch (error) {
        console.error('Error fetching genres:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGenres();
  }, []);

  if (loading) {
    return (
      <div className="flex gap-2 mb-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-8 w-20 bg-gray-200 rounded-full animate-pulse"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="mb-8">
      <h3 className="text-lg font-semibold text-gray-700 mb-4 text-center">Filter by Genre</h3>
      <div className="flex flex-wrap gap-2 justify-center">
        <button
          onClick={() => onGenreSelect(null)}
          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
            selectedGenre === null
              ? 'bg-blue-600 text-white shadow-lg transform scale-105'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          All Genres
        </button>
        {genres.slice(0, 8).map((genre) => (
          <button
            key={genre.id}
            onClick={() => onGenreSelect(genre.id.toString())}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
              selectedGenre === genre.id.toString()
                ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {genre.name}
          </button>
        ))}
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect, useCallback } from 'react';

interface Movie {
  id: number;
  title: string;
  poster_url?: string;
  poster_path?: string;
  release_date?: string;
  rating?: number;
  overview?: string;
}

interface Actor {
  id: number;
  name: string;
  profile_path?: string;
  place_of_birth?: string;
  popularity?: number;
}

interface SearchResults {
  movies: Movie[];
  actors: Actor[];
}

interface Props {
  onResults: (results: SearchResults, query: string) => void;
}

export default function UniversalSearchBar({ onResults }: Props) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [counts, setCounts] = useState({ movies: 0, actors: 0 });
  const [hasSearched, setHasSearched] = useState(false);
  const [prevCounts, setPrevCounts] = useState({ movies: 0, actors: 0 });
  const [lastSearchedQuery, setLastSearchedQuery] = useState(''); // Track last searched query

  const performSearch = useCallback(async (searchQuery: string) => {
    // Prevent duplicate searches for the same query
    if (searchQuery === lastSearchedQuery) {
      return;
    }

    if (!searchQuery.trim()) {
      onResults({ movies: [], actors: [] }, '');
      setCounts({ movies: 0, actors: 0 });
      setPrevCounts({ movies: 0, actors: 0 });
      setHasSearched(false);
      setLastSearchedQuery('');
      return;
    }

    setHasSearched(true);
    setLoading(true);
    setLastSearchedQuery(searchQuery); // Mark this query as searched
    
    try {
      const response = await fetch(`http://localhost:3000/api/search?q=${encodeURIComponent(searchQuery)}&limit=20`);
      const data = await response.json();
      
      const results = {
        movies: data.movies || [],
        actors: data.actors || []
      };
      
      onResults(results, searchQuery);
      
      // Update counts immediately to prevent flickering
      const newCounts = { 
        movies: results.movies.length, 
        actors: results.actors.length 
      };
      setCounts(newCounts);
      setPrevCounts(newCounts);
      
    } catch (error) {
      console.error('Search error:', error);
      onResults({ movies: [], actors: [] }, searchQuery);
      setCounts({ movies: 0, actors: 0 });
      setPrevCounts({ movies: 0, actors: 0 });
    } finally {
      setLoading(false);
    }
  }, [onResults, lastSearchedQuery]);

  useEffect(() => {
    // Debounce search to avoid too many API calls
    const timer = setTimeout(() => {
      performSearch(query);
    }, 150); // Shorter delay for responsive feel but prevents excessive calls

    return () => clearTimeout(timer);
  }, [query, performSearch]);

  return (
    <div className="w-full bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col items-center">
          {/* Search Input */}
          <div className="relative w-full max-w-2xl">
            <input
              type="text"
              className="w-full px-6 py-4 text-lg border-0 rounded-full shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-300 transition-all duration-300"
              placeholder="🔍 Search movies, actors, directors..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {loading && (
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              </div>
            )}
          </div>

          {/* Search Stats */}
          {(hasSearched || query.trim().length > 0) && (
            <div className="flex gap-6 mt-4 text-white transition-opacity duration-300" style={{ minHeight: '48px' }}>
              <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full backdrop-blur-sm transition-all duration-300">
                <span className="font-semibold">🎬 Movies:</span>
                <span className="bg-white/30 px-2 py-1 rounded-full text-sm font-bold min-w-[32px] text-center transition-all duration-200">
                  {loading ? (prevCounts.movies || '...') : counts.movies}
                </span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full backdrop-blur-sm transition-all duration-300">
                <span className="font-semibold">⭐ Actors:</span>
                <span className="bg-white/30 px-2 py-1 rounded-full text-sm font-bold min-w-[32px] text-center transition-all duration-200">
                  {loading ? (prevCounts.actors || '...') : counts.actors}
                </span>
              </div>
              {/* Fixed space for searching indicator to prevent layout shift */}
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
                loading 
                  ? 'bg-yellow-500/80 animate-pulse opacity-100' 
                  : 'bg-transparent opacity-0 pointer-events-none'
              }`} style={{ minWidth: '120px' }}>
                <span className="text-sm font-semibold">🔍 Searching...</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

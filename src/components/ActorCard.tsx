'use client';

import React from 'react';
import Link from 'next/link';

interface Actor {
  id: number;
  name: string;
  profile_path?: string;
  place_of_birth?: string;
  popularity?: number;
  biography?: string;
}

interface Props {
  actor: Actor;
}

export default function ActorCard({ actor }: Props) {
  const profileUrl = actor.profile_path || '/placeholder-actor.svg';
  const popularity = Number(actor.popularity || 0);

  return (
    <Link href={`/actor/${actor.id}`}>
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transform hover:scale-105 transition-all duration-300 cursor-pointer group">
        <div className="relative">
          <img 
            src={profileUrl} 
            alt={actor.name} 
            className="w-full h-64 object-cover group-hover:brightness-110 transition-all duration-300"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = '/placeholder-actor.svg';
            }}
          />
          <div className="absolute top-2 right-2 bg-green-600/80 text-white px-2 py-1 rounded-full text-sm font-bold">
            🔥 {popularity.toFixed(1)}
          </div>
        </div>
        <div className="p-4">
          <h4 className="font-bold text-lg mb-2 text-gray-800 truncate group-hover:text-green-600 transition-colors">
            {actor.name}
          </h4>
          {actor.place_of_birth && (
            <p className="text-sm text-gray-600 mb-2">📍 {actor.place_of_birth}</p>
          )}
          {actor.biography && (
            <p className="text-sm text-gray-700 line-clamp-3">
              {actor.biography.substring(0, 100)}...
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

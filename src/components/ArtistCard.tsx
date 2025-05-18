
import React from "react";
import { Artist } from "../types/music";
import { Link } from "react-router-dom";

interface ArtistCardProps {
  artist: Artist;
  size?: "small" | "medium" | "large";
}

const ArtistCard: React.FC<ArtistCardProps> = ({ artist, size = "medium" }) => {
  const sizeClasses = {
    small: "w-full max-w-[120px]",
    medium: "w-full max-w-[180px]",
    large: "w-full max-w-[240px]",
  };

  return (
    <Link 
      to={`/artist/${artist.id}`}
      className={`group flex flex-col ${sizeClasses[size]} rounded-md overflow-hidden bg-musify-darker hover:bg-musify-light/20 transition-all duration-200`}
    >
      <div className="relative aspect-square overflow-hidden">
        <img 
          src={artist.image} 
          alt={artist.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-4">
          <span className="text-xs font-medium text-white">View Artist</span>
        </div>
      </div>
      <div className="p-3">
        <h3 className="text-sm font-medium truncate">{artist.name}</h3>
        <p className="text-xs text-gray-400">Artist</p>
      </div>
    </Link>
  );
};

export default ArtistCard;

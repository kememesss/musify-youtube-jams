
import React from "react";
import { Song } from "../types/music";
import { usePlayer } from "../contexts/PlayerContext";
import { useAuth } from "../contexts/AuthContext";
import { Heart, Play } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

interface SongCardProps {
  song: Song;
  variant?: "default" | "compact" | "list";
}

const SongCard: React.FC<SongCardProps> = ({ song, variant = "default" }) => {
  const { playSong, currentSong, isPlaying, toggleLike, isLiked } = usePlayer();
  const { isAuthenticated, isVisitor } = useAuth();
  
  const isCurrentlyPlaying = currentSong?.id === song.id && isPlaying;
  const isThisSongLiked = isLiked(song.id);

  const handlePlayClick = () => {
    playSong(song);
  };

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (isVisitor) {
      toast.error("Please log in to like songs");
      return;
    }
    
    toggleLike(song);
  };

  if (variant === "compact") {
    return (
      <div 
        className="group flex items-center gap-3 p-2 rounded-md hover:bg-musify-light/20 transition-colors cursor-pointer"
        onClick={handlePlayClick}
      >
        <div className="relative min-w-12 h-12 bg-musify-light/20 rounded overflow-hidden">
          <img 
            src={song.albumArt} 
            alt={song.title} 
            className="w-full h-full object-cover"
          />
          <div className={cn(
            "absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity",
            isCurrentlyPlaying && "opacity-100"
          )}>
            <Play className="w-5 h-5" fill={isCurrentlyPlaying ? "currentColor" : "none"} />
          </div>
        </div>
        <div className="min-w-0 flex-grow">
          <h3 className="text-sm font-medium truncate">{song.title}</h3>
          <p className="text-xs text-gray-400 truncate">{song.artistName}</p>
        </div>
        <button
          onClick={handleLikeClick}
          className={cn(
            "p-2 rounded-full hover:bg-musify-light/20 opacity-0 group-hover:opacity-100 transition-opacity",
            isThisSongLiked ? "text-red-500 opacity-100" : "text-gray-400"
          )}
        >
          <Heart className={cn("h-4 w-4", isThisSongLiked ? "fill-current" : "")} />
        </button>
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div 
        className="group grid grid-cols-[auto_1fr_auto] items-center gap-3 p-2 rounded-md hover:bg-musify-light/20 transition-colors cursor-pointer"
        onClick={handlePlayClick}
      >
        <div className="relative min-w-12 h-12 bg-musify-light/20 rounded overflow-hidden">
          <img 
            src={song.albumArt} 
            alt={song.title} 
            className="w-full h-full object-cover"
          />
          <div className={cn(
            "absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity",
            isCurrentlyPlaying && "opacity-100"
          )}>
            <Play className="w-5 h-5" fill={isCurrentlyPlaying ? "currentColor" : "none"} />
          </div>
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-medium truncate">{song.title}</h3>
          <p className="text-xs text-gray-400 truncate">{song.artistName}</p>
        </div>
        <div className="flex items-center">
          <span className="text-xs text-gray-400 mr-4">{song.duration}</span>
          <button
            onClick={handleLikeClick}
            className={cn(
              "p-2 rounded-full hover:bg-musify-light/20 opacity-0 group-hover:opacity-100 transition-opacity",
              isThisSongLiked ? "text-red-500 opacity-100" : "text-gray-400"
            )}
          >
            <Heart className={cn("h-4 w-4", isThisSongLiked ? "fill-current" : "")} />
          </button>
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div className="group flex flex-col w-full rounded-md overflow-hidden bg-musify-darker hover:bg-musify-light/20 transition-all duration-200 cursor-pointer">
      <div 
        className="relative aspect-square overflow-hidden"
        onClick={handlePlayClick}
      >
        <img 
          src={song.albumArt} 
          alt={song.title} 
          className="w-full h-full object-cover"
        />
        <div className={cn(
          "absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity",
          isCurrentlyPlaying && "opacity-100"
        )}>
          <div className="p-3 bg-musify-purple rounded-full shadow-xl">
            <Play className="w-5 h-5" fill={isCurrentlyPlaying ? "currentColor" : "none"} />
          </div>
        </div>
      </div>
      <div className="p-3 flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium line-clamp-1">{song.title}</h3>
          <button
            onClick={handleLikeClick}
            className={cn(
              "p-1.5 rounded-full hover:bg-musify-light/20",
              isThisSongLiked ? "text-red-500" : "text-gray-400 opacity-0 group-hover:opacity-100"
            )}
          >
            <Heart className={cn("h-4 w-4", isThisSongLiked ? "fill-current" : "")} />
          </button>
        </div>
        <p className="text-xs text-gray-400 line-clamp-1">{song.artistName}</p>
      </div>
    </div>
  );
};

export default SongCard;

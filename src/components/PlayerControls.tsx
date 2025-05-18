
import React, { useRef, useEffect, useState } from "react";
import { usePlayer } from "../contexts/PlayerContext";
import { Heart, Pause, Play, Repeat, Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";

const PlayerControls: React.FC = () => {
  const { 
    currentSong, 
    isPlaying, 
    playPause, 
    playNext, 
    playPrevious,
    toggleLoop,
    isLooping,
    toggleShuffle,
    isShuffle,
    volume,
    setVolume,
    toggleLike,
    isLiked
  } = usePlayer();

  const [sourceIcon, setSourceIcon] = useState<string>("");
  
  // Set source icon based on current song source
  useEffect(() => {
    if (!currentSong) {
      setSourceIcon("");
      return;
    }
    
    switch (currentSong.source) {
      case 'youtube':
        setSourceIcon("YT");
        break;
      case 'soundcloud':
        setSourceIcon("SC");
        break;
      case 'spotify':
        setSourceIcon("SP");
        break;
      case 'mp3':
        setSourceIcon("MP3");
        break;
      default:
        setSourceIcon("");
    }
  }, [currentSong]);
  
  return (
    <div className="flex flex-col w-full md:flex-row items-center justify-between gap-3 px-4 py-3 bg-musify-darker rounded-lg border border-musify-light/20">
      {currentSong ? (
        <>
          <div className="flex items-center gap-3 w-full md:w-1/4">
            <img
              src={currentSong.albumArt}
              alt={currentSong.title}
              className="h-12 w-12 object-cover rounded"
            />
            <div className="text-left overflow-hidden">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-medium truncate">{currentSong.title}</h4>
                {sourceIcon && (
                  <span className="inline-block px-1.5 py-0.5 bg-musify-light/20 rounded text-xs font-medium">
                    {sourceIcon}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 truncate">{currentSong.artistName}</p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 w-full md:w-2/4">
            <div className="flex items-center gap-2">
              <button
                onClick={toggleShuffle}
                className={cn(
                  "p-2 rounded-full hover:bg-musify-light/20 transition-colors",
                  isShuffle ? "text-musify-purple" : "text-gray-400"
                )}
              >
                <Shuffle className="h-4 w-4" />
              </button>

              <button
                onClick={playPrevious}
                className="p-2 rounded-full hover:bg-musify-light/20 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 20L9 12L19 4V20Z" fill="currentColor" />
                  <rect x="7" y="4" width="2" height="16" fill="currentColor" />
                </svg>
              </button>

              <button
                onClick={playPause}
                className="p-3 bg-white rounded-full hover:bg-gray-200 text-black transition-colors"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5" />
                )}
              </button>

              <button
                onClick={playNext}
                className="p-2 rounded-full hover:bg-musify-light/20 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 4L15 12L5 20V4Z" fill="currentColor" />
                  <rect x="17" y="4" width="2" height="16" fill="currentColor" />
                </svg>
              </button>

              <button
                onClick={toggleLoop}
                className={cn(
                  "p-2 rounded-full hover:bg-musify-light/20 transition-colors",
                  isLooping ? "text-musify-purple" : "text-gray-400"
                )}
              >
                <Repeat className="h-4 w-4" />
              </button>
            </div>
            
            <div className="w-full max-w-md flex items-center gap-2 px-2">
              <span className="text-xs text-gray-400">0:00</span>
              <div className="w-full bg-musify-light/30 rounded-full h-1">
                <div className="bg-musify-purple h-1 rounded-full w-0"></div>
              </div>
              <span className="text-xs text-gray-400">{currentSong.duration}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-1/4 justify-end">
            <button
              onClick={() => currentSong && toggleLike(currentSong)}
              className={cn(
                "p-2 rounded-full hover:bg-musify-light/20 transition-colors",
                currentSong && isLiked(currentSong.id) ? "text-red-500" : "text-gray-400"
              )}
            >
              <Heart className={cn("h-4 w-4", currentSong && isLiked(currentSong.id) ? "fill-current" : "")} />
            </button>
            
            <div className="flex items-center gap-2 w-32">
              <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5.889 16H2a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h3.889l5.294-4.332a.5.5 0 0 1 .817.387v15.89a.5.5 0 0 1-.817.387L5.89 16zm13.517 4.134l-1.416-1.416A8.978 8.978 0 0 0 21 12a8.982 8.982 0 0 0-3.304-6.968l1.42-1.42A10.976 10.976 0 0 1 23 12c0 3.223-1.386 6.122-3.594 8.134zm-3.543-3.543l-1.422-1.422A3.993 3.993 0 0 0 16 12c0-1.43-.75-2.68-1.87-3.392l1.425-1.425A5.985 5.985 0 0 1 18 12c0 1.842-.83 3.49-2.137 4.591z" fill="currentColor" />
              </svg>
              <Slider
                value={[volume]}
                min={0}
                max={100}
                step={1}
                onValueChange={(value) => setVolume(value[0])}
                className="w-full"
              />
            </div>
          </div>
        </>
      ) : (
        <div className="w-full py-2 text-center text-sm text-gray-400">
          Select a song to start playing
        </div>
      )}
    </div>
  );
};

export default PlayerControls;

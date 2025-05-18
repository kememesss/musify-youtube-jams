
import React, { useRef, useEffect, useState } from "react";
import { usePlayer } from "../contexts/PlayerContext";
import { Heart, Pause, Play, Repeat, Shuffle, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";
import { toast } from "@/components/ui/sonner";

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
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const prevVolume = useRef<number>(volume);
  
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

  // Handle mute/unmute
  const toggleMute = () => {
    if (isMuted) {
      setVolume(prevVolume.current);
      setIsMuted(false);
    } else {
      prevVolume.current = volume;
      setVolume(0);
      setIsMuted(true);
    }
  };

  // Handle volume change
  useEffect(() => {
    if (volume === 0) {
      setIsMuted(true);
    } else if (isMuted && volume > 0) {
      setIsMuted(false);
    }
  }, [volume]);
  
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
                title="Toggle Shuffle"
              >
                <Shuffle className="h-4 w-4" />
              </button>

              <button
                onClick={playPrevious}
                className="p-2 rounded-full hover:bg-musify-light/20 transition-colors"
                title="Previous Song"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 20L9 12L19 4V20Z" fill="currentColor" />
                  <rect x="7" y="4" width="2" height="16" fill="currentColor" />
                </svg>
              </button>

              <button
                onClick={playPause}
                className="p-3 bg-white rounded-full hover:bg-gray-200 text-black transition-colors"
                title={isPlaying ? "Pause" : "Play"}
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
                title="Next Song"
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
                title="Toggle Loop"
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
              title="Like Song"
            >
              <Heart className={cn("h-4 w-4", currentSong && isLiked(currentSong.id) ? "fill-current" : "")} />
            </button>
            
            <div className="flex items-center gap-2 w-32">
              <button
                onClick={toggleMute}
                className="text-gray-400 hover:text-white"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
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

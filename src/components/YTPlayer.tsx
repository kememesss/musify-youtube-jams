
import React, { useEffect, useRef } from "react";
import { usePlayer } from "../contexts/PlayerContext";

interface YTPlayerProps {
  visible?: boolean;
}

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

const YTPlayer: React.FC<YTPlayerProps> = ({ visible = true }) => {
  const { 
    currentSong, 
    isPlaying, 
    isLooping, 
    volume,
    playNext 
  } = usePlayer();
  
  const playerRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<any>(null);
  const apiLoadedRef = useRef<boolean>(false);

  // Load YouTube iframe API
  useEffect(() => {
    if (!apiLoadedRef.current) {
      // Load YouTube API script
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

      // Define callback when API is ready
      window.onYouTubeIframeAPIReady = () => {
        apiLoadedRef.current = true;
        if (currentSong) {
          createYouTubePlayer(currentSong.youtubeId);
        }
      };
    }

    return () => {
      // Clean up player if component unmounts
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch (error) {
          console.error("Error destroying YouTube player:", error);
        }
      }
    };
  }, []);

  // Handle song change
  useEffect(() => {
    if (!currentSong) return;

    // If we have an active player and song changes, load the new video
    if (ytPlayerRef.current) {
      ytPlayerRef.current.loadVideoById({
        videoId: currentSong.youtubeId,
        suggestedQuality: 'medium'
      });
    } 
    // If player isn't created yet but API is loaded, create it
    else if (apiLoadedRef.current) {
      createYouTubePlayer(currentSong.youtubeId);
    }
  }, [currentSong]);

  // Handle play/pause
  useEffect(() => {
    if (!ytPlayerRef.current) return;

    try {
      if (isPlaying) {
        ytPlayerRef.current.playVideo();
      } else {
        ytPlayerRef.current.pauseVideo();
      }
    } catch (error) {
      console.error("Error controlling YouTube player:", error);
    }
  }, [isPlaying]);

  // Handle volume change
  useEffect(() => {
    if (!ytPlayerRef.current) return;
    
    try {
      ytPlayerRef.current.setVolume(volume);
    } catch (error) {
      console.error("Error setting volume:", error);
    }
  }, [volume]);

  // Create YouTube player
  const createYouTubePlayer = (videoId: string) => {
    if (!playerRef.current || !window.YT || !window.YT.Player) return;
    
    try {
      ytPlayerRef.current = new window.YT.Player(playerRef.current, {
        height: '100%',
        width: '100%',
        videoId: videoId,
        playerVars: {
          autoplay: isPlaying ? 1 : 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          loop: isLooping ? 1 : 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0
        },
        events: {
          onReady: (event: any) => {
            event.target.setVolume(volume);
            if (isPlaying) event.target.playVideo();
          },
          onStateChange: (event: any) => {
            // When video ends
            if (event.data === window.YT.PlayerState.ENDED) {
              if (isLooping) {
                event.target.playVideo();
              } else {
                playNext();
              }
            }
          },
          onError: (event: any) => {
            console.error("YouTube player error:", event.data);
            playNext();
          }
        }
      });
    } catch (error) {
      console.error("Error creating YouTube player:", error);
    }
  };

  return (
    <div 
      className={`relative w-full ${visible ? 'h-64' : 'h-0'} overflow-hidden bg-musify-darker rounded-md`}
    >
      {visible ? (
        <>
          <div 
            ref={playerRef} 
            className="absolute inset-0"
          ></div>
          {!currentSong && (
            <div className="absolute inset-0 flex items-center justify-center bg-musify-darker text-gray-400">
              No song selected
            </div>
          )}
        </>
      ) : (
        // Hidden player container - needed for YouTube API
        <div ref={playerRef} className="absolute inset-0 opacity-0 pointer-events-none"></div>
      )}
    </div>
  );
};

export default YTPlayer;

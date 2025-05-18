import React, { useEffect, useRef, useState } from "react";
import { usePlayer } from "../contexts/PlayerContext";
import { PlaybackError } from "../types/music";
import { toast } from "@/components/ui/sonner";

interface YTPlayerProps {
  visible?: boolean;
}

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
    SC: any;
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
  const soundcloudPlayerRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [apiLoaded, setApiLoaded] = useState({
    youtube: false,
    soundcloud: false
  });
  const [playbackError, setPlaybackError] = useState<PlaybackError | null>(null);
  const [ytApiLoading, setYtApiLoading] = useState(false);

  // Load YouTube iframe API
  useEffect(() => {
    if (!apiLoaded.youtube && !ytApiLoading) {
      setYtApiLoading(true);
      
      // Check if the API is already loaded
      if (window.YT && window.YT.Player) {
        setApiLoaded(prev => ({ ...prev, youtube: true }));
        console.log("YouTube API was already loaded");
        return;
      }
      
      // Load YouTube API script
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.id = 'youtube-api-script';
      
      // Only add if not already in the document
      if (!document.getElementById('youtube-api-script')) {
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      }

      // Define callback when API is ready
      window.onYouTubeIframeAPIReady = () => {
        setApiLoaded(prev => ({ ...prev, youtube: true }));
        setYtApiLoading(false);
        console.log("YouTube API loaded successfully");
      };
    }

    // Load SoundCloud API
    if (!apiLoaded.soundcloud) {
      const scTag = document.createElement('script');
      scTag.src = 'https://w.soundcloud.com/player/api.js';
      scTag.onload = () => {
        setApiLoaded(prev => ({ ...prev, soundcloud: true }));
        console.log("SoundCloud API loaded successfully");
      };
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(scTag, firstScriptTag);
    }

    return () => {
      // Clean up players if component unmounts
      cleanupPlayers();
    };
  }, []);

  const cleanupPlayers = () => {
    setPlaybackError(null);
    
    if (ytPlayerRef.current) {
      try {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      } catch (error) {
        console.error("Error destroying YouTube player:", error);
      }
    }

    if (soundcloudPlayerRef.current) {
      try {
        soundcloudPlayerRef.current = null;
      } catch (error) {
        console.error("Error destroying SoundCloud player:", error);
      }
    }

    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.src = '';
      } catch (error) {
        console.error("Error cleaning up audio player:", error);
      }
    }
  };

  // Handle song change
  useEffect(() => {
    if (!currentSong) return;
    cleanupPlayers();
    
    console.log("Current song changed:", currentSong);
    console.log("API loaded state:", apiLoaded);

    switch (currentSong.source) {
      case 'youtube':
        if (currentSong.youtubeId) {
          if (apiLoaded.youtube && playerRef.current) {
            console.log("Creating YouTube player for:", currentSong.youtubeId);
            createYouTubePlayer(currentSong.youtubeId);
          } else if (!apiLoaded.youtube) {
            console.log("YouTube API not loaded yet, waiting...");
            // Set a timeout to check again
            const checkInterval = setInterval(() => {
              if (apiLoaded.youtube) {
                clearInterval(checkInterval);
                if (currentSong && currentSong.youtubeId) {
                  console.log("YouTube API now loaded, creating player");
                  createYouTubePlayer(currentSong.youtubeId);
                }
              }
            }, 1000);
            
            // Clear interval after 10 seconds to prevent infinite checking
            setTimeout(() => {
              clearInterval(checkInterval);
              if (!apiLoaded.youtube) {
                handlePlaybackError('youtube', 'YouTube API failed to load. Please refresh the page and try again.');
              }
            }, 10000);
          }
        } else {
          handlePlaybackError('youtube', 'YouTube ID missing for this song');
          playNext();
        }
        break;

      case 'soundcloud':
        if (currentSong.soundcloudUrl && apiLoaded.soundcloud && playerRef.current) {
          createSoundCloudPlayer(currentSong.soundcloudUrl);
        } else if (!currentSong.soundcloudUrl) {
          handlePlaybackError('soundcloud', 'SoundCloud URL missing for this song');
          playNext();
        } else if (!apiLoaded.soundcloud) {
          handlePlaybackError('soundcloud', 'SoundCloud API not loaded yet. Please try again in a moment.');
        }
        break;

      case 'mp3':
        if (currentSong.mp3Url) {
          createAudioPlayer(currentSong.mp3Url);
        } else {
          handlePlaybackError('mp3', 'MP3 URL missing for this song');
          playNext();
        }
        break;

      case 'spotify':
        handlePlaybackError('spotify', 'Spotify playback is not implemented yet');
        setTimeout(() => {
          toast.info('Spotify playback requires premium account. Skipping to next song.');
          playNext();
        }, 1000);
        break;

      default:
        handlePlaybackError('youtube', `Unknown source type: ${currentSong.source}`);
        playNext();
    }
  }, [currentSong, apiLoaded.youtube, apiLoaded.soundcloud]);

  const handlePlaybackError = (source: PlaybackError['source'], message: string, code?: string | number) => {
    setPlaybackError({ source, message, code });
    toast.error(`Playback error: ${message}`);
    console.error(`Playback error [${source}]:`, message, code ? `Code: ${code}` : '');
  };

  // Handle play/pause
  useEffect(() => {
    if (!currentSong || playbackError) return;

    try {
      switch (currentSong.source) {
        case 'youtube':
          if (ytPlayerRef.current) {
            console.log("YouTube player state change, isPlaying:", isPlaying);
            if (isPlaying) {
              ytPlayerRef.current.playVideo();
            } else {
              ytPlayerRef.current.pauseVideo();
            }
          }
          break;

        case 'soundcloud':
          if (soundcloudPlayerRef.current) {
            if (isPlaying) {
              soundcloudPlayerRef.current.play();
            } else {
              soundcloudPlayerRef.current.pause();
            }
          }
          break;

        case 'mp3':
          if (audioRef.current) {
            if (isPlaying) {
              const playPromise = audioRef.current.play();
              if (playPromise !== undefined) {
                playPromise.catch(error => {
                  console.error("Audio play error:", error);
                  handlePlaybackError('mp3', 'Error playing audio file');
                });
              }
            } else {
              audioRef.current.pause();
            }
          }
          break;
      }
    } catch (error) {
      console.error("Error controlling player:", error);
      handlePlaybackError(currentSong.source, 'Error controlling player');
    }
  }, [isPlaying, currentSong, playbackError]);

  // Handle volume change
  useEffect(() => {
    if (!currentSong || playbackError) return;
    
    try {
      switch (currentSong.source) {
        case 'youtube':
          if (ytPlayerRef.current) {
            ytPlayerRef.current.setVolume(volume);
          }
          break;

        case 'soundcloud':
          if (soundcloudPlayerRef.current) {
            soundcloudPlayerRef.current.setVolume(volume / 100);
          }
          break;

        case 'mp3':
          if (audioRef.current) {
            audioRef.current.volume = volume / 100;
          }
          break;
      }
    } catch (error) {
      console.error("Error setting volume:", error);
    }
  }, [volume, currentSong, playbackError]);

  // Create YouTube player
  const createYouTubePlayer = (videoId: string) => {
    if (!playerRef.current) {
      console.error("Player container ref is null");
      return;
    }
    
    if (!window.YT || !window.YT.Player) {
      console.log("YouTube API not fully loaded, retrying in 1 second");
      setTimeout(() => createYouTubePlayer(videoId), 1000);
      return;
    }
    
    try {
      console.log("Creating YouTube player with videoId:", videoId);
      
      // Clear the player container first
      if (playerRef.current.firstChild) {
        playerRef.current.innerHTML = '';
      }
      
      // Create a div element to host the iframe
      const playerDiv = document.createElement('div');
      playerDiv.id = 'youtube-player-container';
      playerRef.current.appendChild(playerDiv);
      
      ytPlayerRef.current = new window.YT.Player('youtube-player-container', {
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
          showinfo: 0,
          origin: window.location.origin
        },
        events: {
          onReady: (event: any) => {
            console.log("YouTube player ready");
            event.target.setVolume(volume);
            if (isPlaying) {
              console.log("Auto-playing YouTube video");
              event.target.playVideo();
            }
            toast.success(`Now playing: ${currentSong?.title}`);
          },
          onStateChange: (event: any) => {
            console.log("YouTube player state changed to:", event.data);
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
            handlePlaybackError('youtube', `YouTube player error: ${getYouTubeErrorMessage(event.data)}`, event.data);
            setTimeout(() => playNext(), 3000);
          }
        }
      });
      
      console.log("YouTube player initialized");
    } catch (error) {
      console.error("Error creating YouTube player:", error);
      handlePlaybackError('youtube', 'Error creating YouTube player');
      playNext();
    }
  };
  
  // Helper function to get more descriptive YouTube error messages
  const getYouTubeErrorMessage = (errorCode: number): string => {
    switch(errorCode) {
      case 2:
        return "Invalid parameter in the request. Please try a different song.";
      case 5:
        return "The requested content cannot be played in HTML5 player or another error related to the HTML5 player has occurred.";
      case 100:
        return "The video requested was not found. This error occurs when a video has been removed or marked as private.";
      case 101:
      case 150:
        return "The owner of the requested video does not allow it to be played in embedded players.";
      default:
        return `Unknown error (code: ${errorCode})`;
    }
  };

  // Create SoundCloud player
  const createSoundCloudPlayer = (soundcloudUrl: string) => {
    if (!playerRef.current || !window.SC) {
      setTimeout(() => createSoundCloudPlayer(soundcloudUrl), 1000); // Retry after 1 second
      return;
    }

    try {
      // Clear the player container first
      playerRef.current.innerHTML = '';
      
      // Create iframe for SoundCloud
      const iframe = document.createElement('iframe');
      iframe.width = '100%';
      iframe.height = '100%';
      iframe.allow = 'autoplay';
      iframe.src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(soundcloudUrl)}&auto_play=${isPlaying ? 'true' : 'false'}&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=true`;
      playerRef.current.appendChild(iframe);
      
      // Initialize SoundCloud Widget API
      soundcloudPlayerRef.current = window.SC.Widget(iframe);
      
      soundcloudPlayerRef.current.bind(window.SC.Widget.Events.READY, () => {
        soundcloudPlayerRef.current.setVolume(volume / 100);
        if (isPlaying) {
          soundcloudPlayerRef.current.play();
        }
        toast.success(`Now playing: ${currentSong?.title}`);
      });
      
      soundcloudPlayerRef.current.bind(window.SC.Widget.Events.FINISH, () => {
        if (isLooping) {
          soundcloudPlayerRef.current.seekTo(0);
          soundcloudPlayerRef.current.play();
        } else {
          playNext();
        }
      });
      
      soundcloudPlayerRef.current.bind(window.SC.Widget.Events.ERROR, () => {
        handlePlaybackError('soundcloud', 'SoundCloud player error');
        playNext();
      });
    } catch (error) {
      console.error("Error creating SoundCloud player:", error);
      handlePlaybackError('soundcloud', 'Error creating SoundCloud player');
      playNext();
    }
  };

  // Create Audio player for MP3 files
  const createAudioPlayer = (mp3Url: string) => {
    if (!playerRef.current) return;
    
    try {
      // Clear the player container first
      playerRef.current.innerHTML = '';
      
      // Create audio element
      const audio = document.createElement('audio');
      audio.controls = false;
      audio.src = mp3Url;
      audio.volume = volume / 100;
      
      if (isPlaying) {
        audio.play().catch(error => {
          console.error("Audio play error:", error);
          handlePlaybackError('mp3', 'Error playing audio file');
        });
      }
      
      // Handle audio events
      audio.addEventListener('playing', () => {
        toast.success(`Now playing: ${currentSong?.title}`);
      });
      
      audio.addEventListener('ended', () => {
        if (isLooping) {
          audio.currentTime = 0;
          audio.play().catch(error => {
            console.error("Audio replay error:", error);
            handlePlaybackError('mp3', 'Error replaying audio file');
          });
        } else {
          playNext();
        }
      });
      
      audio.addEventListener('error', (e) => {
        console.error("Audio player error:", e);
        handlePlaybackError('mp3', 'Audio player error');
        playNext();
      });
      
      // Store reference and append to container
      audioRef.current = audio;
      
      // Create a visualizer or cover art display
      const visualizer = document.createElement('div');
      visualizer.className = 'flex items-center justify-center w-full h-full bg-musify-darker';
      
      if (currentSong?.albumArt) {
        const coverArt = document.createElement('img');
        coverArt.src = currentSong.albumArt;
        coverArt.className = 'max-h-full max-w-full object-contain';
        visualizer.appendChild(coverArt);
      } else {
        const defaultVisual = document.createElement('div');
        defaultVisual.className = 'text-xl text-gray-400';
        defaultVisual.textContent = 'Now Playing: ' + (currentSong?.title || 'Unknown Song');
        visualizer.appendChild(defaultVisual);
      }
      
      playerRef.current.appendChild(visualizer);
      playerRef.current.appendChild(audio);
    } catch (error) {
      console.error("Error creating audio player:", error);
      handlePlaybackError('mp3', 'Error creating audio player');
      playNext();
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
          {playbackError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-musify-darker bg-opacity-80 text-red-400 p-4 z-10">
              <p className="font-medium">Playback Error</p>
              <p className="text-sm mt-2 text-center">{playbackError.message}</p>
            </div>
          )}
        </>
      ) : (
        // Hidden player container - needed for various media APIs
        <div ref={playerRef} className="absolute inset-0 opacity-0 pointer-events-none"></div>
      )}
    </div>
  );
};

export default YTPlayer;

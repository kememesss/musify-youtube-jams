
import React, { useEffect, useRef, useState } from "react";
import { usePlayer } from "../contexts/PlayerContext";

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

  // Load YouTube iframe API
  useEffect(() => {
    if (!apiLoaded.youtube) {
      // Load YouTube API script
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

      // Define callback when API is ready
      window.onYouTubeIframeAPIReady = () => {
        setApiLoaded(prev => ({ ...prev, youtube: true }));
      };
    }

    // Load SoundCloud API
    if (!apiLoaded.soundcloud) {
      const scTag = document.createElement('script');
      scTag.src = 'https://w.soundcloud.com/player/api.js';
      scTag.onload = () => {
        setApiLoaded(prev => ({ ...prev, soundcloud: true }));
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

    switch (currentSong.source) {
      case 'youtube':
        if (currentSong.youtubeId) {
          if (apiLoaded.youtube && playerRef.current) {
            createYouTubePlayer(currentSong.youtubeId);
          }
        } else {
          console.error("YouTube ID missing for song:", currentSong.title);
          playNext();
        }
        break;

      case 'soundcloud':
        if (currentSong.soundcloudUrl && apiLoaded.soundcloud && playerRef.current) {
          createSoundCloudPlayer(currentSong.soundcloudUrl);
        } else if (!currentSong.soundcloudUrl) {
          console.error("SoundCloud URL missing for song:", currentSong.title);
          playNext();
        }
        break;

      case 'mp3':
        if (currentSong.mp3Url) {
          createAudioPlayer(currentSong.mp3Url);
        } else {
          console.error("MP3 URL missing for song:", currentSong.title);
          playNext();
        }
        break;

      case 'spotify':
        console.log("Spotify playback not implemented yet");
        // For now, we'll just move to the next song if we encounter a Spotify track
        playNext();
        break;

      default:
        console.error("Unknown source type:", currentSong.source);
        playNext();
    }
  }, [currentSong, apiLoaded.youtube, apiLoaded.soundcloud]);

  // Handle play/pause
  useEffect(() => {
    if (!currentSong) return;

    try {
      switch (currentSong.source) {
        case 'youtube':
          if (ytPlayerRef.current) {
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
              audioRef.current.play();
            } else {
              audioRef.current.pause();
            }
          }
          break;
      }
    } catch (error) {
      console.error("Error controlling player:", error);
    }
  }, [isPlaying, currentSong]);

  // Handle volume change
  useEffect(() => {
    if (!currentSong) return;
    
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
  }, [volume, currentSong]);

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

  // Create SoundCloud player
  const createSoundCloudPlayer = (soundcloudUrl: string) => {
    if (!playerRef.current || !window.SC) return;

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
        console.error("SoundCloud player error");
        playNext();
      });
    } catch (error) {
      console.error("Error creating SoundCloud player:", error);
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
        audio.play();
      }
      
      // Handle audio events
      audio.addEventListener('ended', () => {
        if (isLooping) {
          audio.currentTime = 0;
          audio.play();
        } else {
          playNext();
        }
      });
      
      audio.addEventListener('error', () => {
        console.error("Audio player error");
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
        // Hidden player container - needed for various media APIs
        <div ref={playerRef} className="absolute inset-0 opacity-0 pointer-events-none"></div>
      )}
    </div>
  );
};

export default YTPlayer;

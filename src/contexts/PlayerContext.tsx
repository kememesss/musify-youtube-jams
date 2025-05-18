
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { PlayerState, Song } from "../types/music";
import { toast } from "@/components/ui/sonner";

interface PlayerContextType extends PlayerState {
  playPause: () => void;
  playNext: () => void;
  playPrevious: () => void;
  playSong: (song: Song) => void;
  toggleLoop: () => void;
  toggleShuffle: () => void;
  setVolume: (volume: number) => void;
  likedSongs: Song[];
  toggleLike: (song: Song) => void;
  isLiked: (songId: string) => boolean;
}

const initialState: PlayerState = {
  currentSong: null,
  isPlaying: false,
  queue: [],
  isLooping: false,
  isShuffle: false,
  volume: 80,
};

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error("usePlayer must be used within a PlayerProvider");
  }
  return context;
};

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [playerState, setPlayerState] = useState<PlayerState>(initialState);
  const [likedSongs, setLikedSongs] = useState<Song[]>([]);

  // Load player state and liked songs from localStorage on mount
  useEffect(() => {
    const savedPlayerState = localStorage.getItem("musify_player_state");
    if (savedPlayerState) {
      try {
        const parsed = JSON.parse(savedPlayerState);
        setPlayerState(parsed);
      } catch (error) {
        console.error("Failed to parse player state:", error);
      }
    }

    const savedLikedSongs = localStorage.getItem("musify_liked_songs");
    if (savedLikedSongs) {
      try {
        const parsed = JSON.parse(savedLikedSongs);
        setLikedSongs(parsed);
      } catch (error) {
        console.error("Failed to parse liked songs:", error);
      }
    }
  }, []);

  // Save player state and liked songs to localStorage when they change
  useEffect(() => {
    if (playerState !== initialState) {
      localStorage.setItem("musify_player_state", JSON.stringify(playerState));
    }
  }, [playerState]);

  useEffect(() => {
    localStorage.setItem("musify_liked_songs", JSON.stringify(likedSongs));
  }, [likedSongs]);

  const playPause = useCallback(() => {
    if (!playerState.currentSong) return;

    setPlayerState((prev) => ({
      ...prev,
      isPlaying: !prev.isPlaying,
    }));
  }, [playerState.currentSong]);

  const playSong = useCallback((song: Song) => {
    setPlayerState((prev) => ({
      ...prev,
      currentSong: song,
      isPlaying: true,
      queue: prev.queue.some(s => s.id === song.id) 
        ? prev.queue 
        : [...prev.queue, song]
    }));
  }, []);

  const playNext = useCallback(() => {
    const { currentSong, queue, isShuffle } = playerState;
    if (!currentSong || queue.length <= 1) return;

    const currentIndex = queue.findIndex(song => song.id === currentSong.id);
    
    let nextIndex;
    if (isShuffle) {
      // Random song but not the current one
      do {
        nextIndex = Math.floor(Math.random() * queue.length);
      } while (nextIndex === currentIndex && queue.length > 1);
    } else {
      nextIndex = (currentIndex + 1) % queue.length;
    }

    setPlayerState(prev => ({
      ...prev,
      currentSong: queue[nextIndex],
      isPlaying: true
    }));
  }, [playerState]);

  const playPrevious = useCallback(() => {
    const { currentSong, queue } = playerState;
    if (!currentSong || queue.length <= 1) return;

    const currentIndex = queue.findIndex(song => song.id === currentSong.id);
    const prevIndex = currentIndex === 0 ? queue.length - 1 : currentIndex - 1;

    setPlayerState(prev => ({
      ...prev,
      currentSong: queue[prevIndex],
      isPlaying: true
    }));
  }, [playerState]);

  const toggleLoop = useCallback(() => {
    setPlayerState(prev => ({
      ...prev,
      isLooping: !prev.isLooping,
    }));
  }, []);

  const toggleShuffle = useCallback(() => {
    setPlayerState(prev => ({
      ...prev,
      isShuffle: !prev.isShuffle,
    }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    setPlayerState(prev => ({
      ...prev,
      volume,
    }));
  }, []);

  const toggleLike = useCallback((song: Song) => {
    setLikedSongs(prev => {
      const isAlreadyLiked = prev.some(s => s.id === song.id);
      
      if (isAlreadyLiked) {
        toast.info(`Removed "${song.title}" from your liked songs`);
        return prev.filter(s => s.id !== song.id);
      } else {
        toast.success(`Added "${song.title}" to your liked songs`);
        return [...prev, song];
      }
    });
  }, []);

  const isLiked = useCallback((songId: string) => {
    return likedSongs.some(song => song.id === songId);
  }, [likedSongs]);

  return (
    <PlayerContext.Provider
      value={{
        ...playerState,
        playPause,
        playNext,
        playPrevious,
        playSong,
        toggleLoop,
        toggleShuffle,
        setVolume,
        likedSongs,
        toggleLike,
        isLiked,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

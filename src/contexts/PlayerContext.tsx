import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { PlayerState, Song } from "../types/music";
import { toast } from "@/components/ui/sonner";

interface PlayerContextType extends PlayerState {
  playPause: () => void;
  setPlaying: (playing: boolean) => void;
  playNext: () => void;
  playPrevious: () => void;
  /** Play `song`. Pass the list it came from to make that list the queue. */
  playSong: (song: Song, list?: Song[]) => void;
  /** Called by the playback engine when a track finishes (loop is handled there). */
  onTrackEnded: () => void;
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

const PLAYER_KEY = "musify_player_state";
const LIKED_KEY = "musify_liked_songs";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

/** Pick the next index; shuffle never repeats the current track when avoidable. */
function nextIndex(state: PlayerState, direction: 1 | -1): number | null {
  const { currentSong, queue, isShuffle } = state;
  if (!currentSong || queue.length <= 1) return null;
  const current = queue.findIndex((s) => s.id === currentSong.id);
  if (isShuffle && direction === 1) {
    let i = current;
    while (i === current) i = Math.floor(Math.random() * queue.length);
    return i;
  }
  return (current + direction + queue.length) % queue.length;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) throw new Error("usePlayer must be used within a PlayerProvider");
  return context;
};

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Lazy init so the first render already has saved state (no save-before-load race).
  // Never resume as "playing": browsers block autoplay after a reload.
  const [playerState, setPlayerState] = useState<PlayerState>(() => ({
    ...initialState,
    ...readJson<Partial<PlayerState>>(PLAYER_KEY, {}),
    isPlaying: false,
  }));
  const [likedSongs, setLikedSongs] = useState<Song[]>(() => readJson<Song[]>(LIKED_KEY, []));

  useEffect(() => writeJson(PLAYER_KEY, playerState), [playerState]);
  useEffect(() => writeJson(LIKED_KEY, likedSongs), [likedSongs]);

  const playPause = useCallback(() => {
    setPlayerState((prev) => (prev.currentSong ? { ...prev, isPlaying: !prev.isPlaying } : prev));
  }, []);

  const setPlaying = useCallback((playing: boolean) => {
    setPlayerState((prev) => (prev.isPlaying === playing ? prev : { ...prev, isPlaying: playing }));
  }, []);

  const playSong = useCallback((song: Song, list?: Song[]) => {
    setPlayerState((prev) => {
      let queue = prev.queue;
      if (list && list.length) {
        queue = list.some((s) => s.id === song.id) ? list : [song, ...list];
      } else if (!prev.queue.some((s) => s.id === song.id)) {
        queue = [...prev.queue, song];
      }
      return { ...prev, currentSong: song, isPlaying: true, queue };
    });
  }, []);

  const step = useCallback((direction: 1 | -1) => {
    setPlayerState((prev) => {
      const i = nextIndex(prev, direction);
      return i === null ? prev : { ...prev, currentSong: prev.queue[i], isPlaying: true };
    });
  }, []);

  const playNext = useCallback(() => step(1), [step]);
  const playPrevious = useCallback(() => step(-1), [step]);

  const onTrackEnded = useCallback(() => {
    setPlayerState((prev) => {
      const i = nextIndex(prev, 1);
      return i === null
        ? { ...prev, isPlaying: false }
        : { ...prev, currentSong: prev.queue[i], isPlaying: true };
    });
  }, []);

  const toggleLoop = useCallback(() => setPlayerState((p) => ({ ...p, isLooping: !p.isLooping })), []);
  const toggleShuffle = useCallback(() => setPlayerState((p) => ({ ...p, isShuffle: !p.isShuffle })), []);
  const setVolume = useCallback((volume: number) => setPlayerState((p) => ({ ...p, volume })), []);

  const toggleLike = useCallback((song: Song) => {
    setLikedSongs((prev) => {
      if (prev.some((s) => s.id === song.id)) {
        toast.info(`Removed "${song.title}" from your liked songs`);
        return prev.filter((s) => s.id !== song.id);
      }
      toast.success(`Added "${song.title}" to your liked songs`);
      return [...prev, song];
    });
  }, []);

  const likedIds = useMemo(() => new Set(likedSongs.map((s) => s.id)), [likedSongs]);
  const isLiked = useCallback((songId: string) => likedIds.has(songId), [likedIds]);

  return (
    <PlayerContext.Provider
      value={{
        ...playerState,
        playPause,
        setPlaying,
        playNext,
        playPrevious,
        playSong,
        onTrackEnded,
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

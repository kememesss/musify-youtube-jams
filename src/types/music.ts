
export interface Artist {
  id: string;
  name: string;
  image: string;
  bio?: string;
}

export interface Song {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  albumArt: string;
  youtubeId?: string;
  soundcloudUrl?: string;
  spotifyId?: string;
  mp3Url?: string;
  source: "youtube" | "soundcloud" | "spotify" | "mp3";
  duration?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isVisitor: boolean;
}

export type PlayerState = {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  isLooping: boolean;
  isShuffle: boolean;
  volume: number;
};

export interface PlaybackError {
  source: "youtube" | "soundcloud" | "spotify" | "mp3";
  message: string;
  code?: string | number;
}

import { Song } from "@/types/music";

export type AdapterKind = "youtube" | "soundcloud" | "mp3" | "spotify-sdk" | "spotify-embed";

export interface AdapterCallbacks {
  /** The track is loaded and playing (or ready to play). */
  onReady: () => void;
  onEnded: () => void;
  /** `unreachable`: the provider can't be reached at all, so skipping to another of its tracks won't help. */
  onError: (message: string, opts?: { unreachable?: boolean }) => void;
  /** For adapters that know play/pause state changed outside Musify's controls (e.g. embed UI). */
  onPlayStateChange?: (playing: boolean) => void;
}

export interface AdapterDeps {
  getSpotifyToken: (opts?: { forceRefresh?: boolean }) => Promise<string | null>;
  initialVolume: number;
}

export interface PlayerAdapter {
  readonly kind: AdapterKind;
  load(song: Song, autoplay: boolean): Promise<void>;
  play(): void;
  pause(): void;
  seek(seconds: number): void;
  /** 0–100 */
  setVolume(volume: number): void;
  /** seconds */
  getState(): { position: number; duration: number };
  destroy(): void;
}

export type AdapterFactory = (
  container: HTMLElement,
  callbacks: AdapterCallbacks,
  deps: AdapterDeps,
) => PlayerAdapter;

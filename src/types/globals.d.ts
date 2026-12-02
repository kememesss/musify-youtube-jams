/**
 * Minimal typings for the third-party browser SDKs Musify loads at runtime.
 * Only the members we actually use are declared.
 */

interface ImportMetaEnv {
  readonly VITE_YOUTUBE_API_KEY?: string;
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_SPOTIFY_CLIENT_ID?: string;
  readonly VITE_SPOTIFY_REDIRECT_URI?: string;
}

// ---------- YouTube IFrame Player API ----------
declare namespace YT {
  enum PlayerState {
    UNSTARTED = -1,
    ENDED = 0,
    PLAYING = 1,
    PAUSED = 2,
    BUFFERING = 3,
    CUED = 5,
  }
  interface PlayerEvent {
    target: Player;
    data: number;
  }
  interface PlayerOptions {
    height?: string | number;
    width?: string | number;
    videoId?: string;
    /** Embed origin, e.g. https://www.youtube-nocookie.com */
    host?: string;
    playerVars?: Record<string, string | number>;
    events?: {
      onReady?: (e: PlayerEvent) => void;
      onStateChange?: (e: PlayerEvent) => void;
      onError?: (e: PlayerEvent) => void;
    };
  }
  class Player {
    constructor(el: HTMLElement | string, options: PlayerOptions);
    loadVideoById(videoId: string): void;
    cueVideoById(videoId: string): void;
    playVideo(): void;
    pauseVideo(): void;
    seekTo(seconds: number, allowSeekAhead: boolean): void;
    setVolume(volume: number): void;
    getCurrentTime(): number;
    getDuration(): number;
    destroy(): void;
  }
}

// ---------- Spotify Web Playback SDK (Premium only) ----------
declare namespace Spotify {
  interface Track {
    uri: string;
    id: string | null;
    name: string;
  }
  interface PlaybackState {
    paused: boolean;
    position: number;
    duration: number;
    track_window: { current_track: Track; previous_tracks: Track[] };
  }
  interface ErrorPayload {
    message: string;
  }
  interface PlayerInit {
    name: string;
    getOAuthToken: (cb: (token: string) => void) => void;
    volume?: number;
  }
  class Player {
    constructor(options: PlayerInit);
    connect(): Promise<boolean>;
    disconnect(): void;
    addListener(event: "ready" | "not_ready", cb: (d: { device_id: string }) => void): boolean;
    addListener(event: "player_state_changed", cb: (s: PlaybackState | null) => void): boolean;
    addListener(
      event: "initialization_error" | "authentication_error" | "account_error" | "playback_error",
      cb: (e: ErrorPayload) => void,
    ): boolean;
    resume(): Promise<void>;
    pause(): Promise<void>;
    seek(positionMs: number): Promise<void>;
    setVolume(volume: number): Promise<void>;
    activateElement(): Promise<void>;
  }
}

// ---------- Spotify Embed iFrame API (Free + Guest) ----------
interface SpotifyEmbedPlaybackUpdate {
  data: { isPaused: boolean; isBuffering: boolean; duration: number; position: number };
}
interface SpotifyEmbedController {
  loadUri(uri: string): void;
  play(): void;
  pause(): void;
  resume(): void;
  seek(seconds: number): void;
  destroy(): void;
  addListener(event: "ready", cb: () => void): void;
  addListener(event: "playback_update", cb: (e: SpotifyEmbedPlaybackUpdate) => void): void;
}
interface SpotifyEmbedIFrameAPI {
  createController(
    el: HTMLElement,
    options: { uri: string; width?: string | number; height?: string | number },
    cb: (controller: SpotifyEmbedController) => void,
  ): void;
}

// ---------- SoundCloud Widget API ----------
interface SoundCloudWidget {
  bind(event: string, cb: () => void): void;
  play(): void;
  pause(): void;
  seekTo(ms: number): void;
  setVolume(volume: number): void;
  getPosition(cb: (ms: number) => void): void;
  getDuration(cb: (ms: number) => void): void;
}
interface SoundCloudSC {
  Widget: ((iframe: HTMLIFrameElement) => SoundCloudWidget) & {
    Events: { READY: string; FINISH: string; ERROR: string };
  };
}

// ---------- Google Identity Services (token model) ----------
interface GoogleTokenResponse {
  access_token: string;
  expires_in: number;
  scope: string;
  error?: string;
  error_description?: string;
}
interface GoogleTokenClient {
  requestAccessToken(overrides?: { prompt?: string }): void;
}
interface GoogleAccountsOAuth2 {
  initTokenClient(config: {
    client_id: string;
    scope: string;
    callback: (resp: GoogleTokenResponse) => void;
    error_callback?: (err: { type: string; message?: string }) => void;
  }): GoogleTokenClient;
  revoke(token: string, done?: () => void): void;
}

interface Window {
  YT?: typeof YT;
  onYouTubeIframeAPIReady?: () => void;
  Spotify?: typeof Spotify;
  onSpotifyWebPlaybackSDKReady?: () => void;
  onSpotifyIframeApiReady?: (api: SpotifyEmbedIFrameAPI) => void;
  SC?: SoundCloudSC;
  google?: { accounts: { oauth2: GoogleAccountsOAuth2 } };
}

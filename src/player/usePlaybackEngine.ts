import { RefObject, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/sonner";
import { usePlayer } from "@/contexts/PlayerContext";
import { useAuth } from "@/contexts/AuthContext";
import { Song } from "@/types/music";
import { PlatformTier } from "@/types/accounts";
import { AdapterCallbacks, AdapterFactory, AdapterKind, PlayerAdapter } from "./types";
import { registerSeek, resetProgress, setProgress } from "./engineBridge";
import { createYouTubeAdapter } from "./adapters/youtube";
import { createMp3Adapter } from "./adapters/mp3";
import { createSoundCloudAdapter } from "./adapters/soundcloud";
import { createSpotifySdkAdapter } from "./adapters/spotifySdk";
import { createSpotifyEmbedAdapter } from "./adapters/spotifyEmbed";

const factories: Record<AdapterKind, AdapterFactory> = {
  youtube: createYouTubeAdapter,
  mp3: createMp3Adapter,
  soundcloud: createSoundCloudAdapter,
  "spotify-sdk": createSpotifySdkAdapter,
  "spotify-embed": createSpotifyEmbedAdapter,
};

/** Spotify Premium → full playback via the SDK; Free / guest → Spotify's embed. */
export function adapterKindFor(song: Song, spotifyTier: PlatformTier | null): AdapterKind {
  if (song.source === "spotify") return spotifyTier === "premium" ? "spotify-sdk" : "spotify-embed";
  return song.source;
}

const MAX_CONSECUTIVE_ERRORS = 3;
/** Ignore play/pause echoes from the player right after a track change. */
const LOAD_GRACE_MS = 2000;

export function usePlaybackEngine(containerRef: RefObject<HTMLDivElement>) {
  const { currentSong, isPlaying, isLooping, volume, onTrackEnded, setPlaying } = usePlayer();
  const { spotifyTier, tokenGetters } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const adapterRef = useRef<PlayerAdapter | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const loadedKeyRef = useRef<string | null>(null);
  const loadedAtRef = useRef(0);
  const errorStreakRef = useRef(0);

  // Latest values for adapter callbacks, so they never act on stale state.
  const live = useRef({ isLooping, isPlaying, volume, onTrackEnded, setPlaying, getSpotifyToken: tokenGetters.spotify });
  live.current = { isLooping, isPlaying, volume, onTrackEnded, setPlaying, getSpotifyToken: tokenGetters.spotify };

  const kind = currentSong ? adapterKindFor(currentSong, spotifyTier) : null;
  const songKey = currentSong && kind ? `${currentSong.id}|${kind}` : null;

  const destroyAdapter = useCallback(() => {
    adapterRef.current?.destroy();
    adapterRef.current = null;
    hostRef.current?.remove();
    hostRef.current = null;
  }, []);

  const createAdapter = useCallback((k: AdapterKind): PlayerAdapter | null => {
    const container = containerRef.current;
    if (!container) return null;
    const host = document.createElement("div");
    host.className = "absolute inset-0";
    container.appendChild(host);

    // `self` is filled in below; callbacks from a replaced adapter are ignored.
    let self: PlayerAdapter | null = null;
    const active = () => self !== null && adapterRef.current === self;

    const callbacks: AdapterCallbacks = {
      onReady: () => {
        if (!active()) return;
        errorStreakRef.current = 0;
        setError(null);
      },
      onEnded: () => {
        if (!active()) return;
        if (live.current.isLooping) {
          self!.seek(0);
          self!.play();
        } else {
          live.current.onTrackEnded();
        }
      },
      onError: (message) => {
        if (!active()) return;
        setError(message);
        toast.error(message);
        errorStreakRef.current += 1;
        if (errorStreakRef.current < MAX_CONSECUTIVE_ERRORS) {
          window.setTimeout(() => active() && live.current.onTrackEnded(), 2500);
        } else {
          live.current.setPlaying(false);
        }
      },
      onPlayStateChange: (playing) => {
        if (!active() || Date.now() - loadedAtRef.current < LOAD_GRACE_MS) return;
        if (playing !== live.current.isPlaying) live.current.setPlaying(playing);
      },
    };

    self = factories[k](host, callbacks, {
      getSpotifyToken: (o) => live.current.getSpotifyToken(o),
      initialVolume: live.current.volume,
    });
    hostRef.current = host;
    return self;
  }, [containerRef]);

  // Track changes and play/pause share one effect so a new track is loaded
  // exactly once (with autoplay) instead of load + a separate play() call.
  useEffect(() => {
    if (!currentSong || !kind || !songKey) return;

    if (loadedKeyRef.current !== songKey) {
      loadedKeyRef.current = songKey;
      if (adapterRef.current?.kind !== kind) {
        destroyAdapter();
        adapterRef.current = createAdapter(kind);
      }
      setError(null);
      resetProgress();
      loadedAtRef.current = Date.now();
      void adapterRef.current?.load(currentSong, isPlaying);
      return;
    }

    const a = adapterRef.current;
    if (!a) return;
    if (isPlaying) a.play();
    else a.pause();
    // currentSong/kind are captured through songKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songKey, isPlaying, createAdapter, destroyAdapter]);

  useEffect(() => {
    adapterRef.current?.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    if (!songKey) return;
    const id = window.setInterval(() => {
      const a = adapterRef.current;
      if (a) setProgress(a.getState());
    }, 500);
    return () => window.clearInterval(id);
  }, [songKey]);

  useEffect(() => {
    registerSeek((s) => adapterRef.current?.seek(s));
    return () => {
      registerSeek(null);
      destroyAdapter();
      loadedKeyRef.current = null;
    };
  }, [destroyAdapter]);

  return { error, kind };
}

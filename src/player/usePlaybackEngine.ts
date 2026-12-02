import { RefObject, useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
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
import { peekYouTubeMatch, rejectYouTubeMatch, resolveYouTubeMatch } from "./youtubeMatch";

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
  const { accounts, spotifyTier, tokenGetters } = useAuth();
  const [error, setError] = useState<string | null>(null);
  /** The current provider can't be reached at all; the dock offers a retry. */
  const [unreachable, setUnreachable] = useState(false);
  /** YouTube didn't load on this network, so stop sending Spotify tracks to it. */
  const [youtubeBlocked, setYoutubeBlocked] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);
  const [, refreshMatch] = useReducer((n: number) => n + 1, 0);

  const adapterRef = useRef<PlayerAdapter | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const loadedKeyRef = useRef<string | null>(null);
  const loadedAtRef = useRef(0);
  const errorStreakRef = useRef(0);

  // Latest values for adapter callbacks, so they never act on stale state.
  const live = useRef({
    isLooping,
    isPlaying,
    volume,
    onTrackEnded,
    setPlaying,
    getSpotifyToken: tokenGetters.spotify,
    matchedSongId: null as string | null,
  });

  // Without a linked Spotify account a Spotify track is only a 30-second
  // preview, so play the same song from YouTube instead when one can be found.
  const wantsMatch = currentSong?.source === "spotify" && !accounts.spotify && !youtubeBlocked;
  const match = wantsMatch && currentSong ? peekYouTubeMatch(currentSong) : null;
  const resolving = wantsMatch && match === undefined;
  const playSong = useMemo<Song | null>(
    () => (currentSong && match ? { ...currentSong, source: "youtube", youtubeId: match } : currentSong),
    [currentSong, match],
  );

  live.current = {
    isLooping,
    isPlaying,
    volume,
    onTrackEnded,
    setPlaying,
    getSpotifyToken: tokenGetters.spotify,
    matchedSongId: match && currentSong ? currentSong.id : null,
  };

  const kind = playSong && !resolving ? adapterKindFor(playSong, spotifyTier) : null;
  const songKey = playSong && kind ? `${playSong.id}|${kind}` : null;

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
      onError: (message, opts) => {
        if (!active()) return;
        const { matchedSongId } = live.current;
        if (opts?.unreachable) {
          if (matchedSongId) {
            // Changes the adapter kind, so the track reloads in Spotify's embed.
            setYoutubeBlocked(true);
            toast.info("YouTube isn't reachable on this network. Playing Spotify previews instead.");
            return;
          }
          // Drop the dead player so the next track (or a retry) starts a fresh one.
          destroyAdapter();
          setError(message);
          setUnreachable(true);
          toast.error(message);
          live.current.setPlaying(false);
          return;
        }
        if (matchedSongId) {
          // The matched video won't play here: fall back to Spotify's own player.
          rejectYouTubeMatch(matchedSongId);
          refreshMatch();
          return;
        }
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
  }, [containerRef, destroyAdapter]);

  // Track changes and play/pause share one effect so a new track is loaded
  // exactly once (with autoplay) instead of load + a separate play() call.
  useEffect(() => {
    if (!resolving || !currentSong) return;
    adapterRef.current?.pause(); // the previous track shouldn't keep playing during the lookup
    resetProgress();
    setError(null);
    setUnreachable(false);
    let cancelled = false;
    void resolveYouTubeMatch(currentSong, accounts.youtube ? tokenGetters.youtube : undefined).then(() => {
      if (!cancelled) refreshMatch();
    });
    return () => {
      cancelled = true;
    };
    // Keyed on the song id; the token getter is stable enough for one lookup.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolving, currentSong?.id]);

  useEffect(() => {
    if (!playSong || !kind || !songKey) return;

    if (loadedKeyRef.current !== songKey) {
      loadedKeyRef.current = songKey;
      if (adapterRef.current?.kind !== kind) {
        destroyAdapter();
        adapterRef.current = createAdapter(kind);
      }
      setError(null);
      setUnreachable(false);
      resetProgress();
      loadedAtRef.current = Date.now();
      void adapterRef.current?.load(playSong, isPlaying);
      return;
    }

    const a = adapterRef.current;
    if (!a) return;
    if (isPlaying) a.play();
    else a.pause();
    // playSong/kind are captured through songKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songKey, isPlaying, retryNonce, createAdapter, destroyAdapter]);

  /** Start the current track again from scratch, e.g. after the network changed. */
  const retry = useCallback(() => {
    destroyAdapter();
    loadedKeyRef.current = null;
    setError(null);
    setUnreachable(false);
    setYoutubeBlocked(false);
    setRetryNonce((n) => n + 1);
    live.current.setPlaying(true);
  }, [destroyAdapter]);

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

  return { error, kind, resolving, matched: Boolean(match), retry: unreachable ? retry : null };
}
